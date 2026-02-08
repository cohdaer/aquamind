import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface DayStats {
    name: string;
    ml: number;
}

interface StatsState {
    weeklyData: DayStats[];
    monthlyData: DayStats[];
    totalVolume: number;
    completionRate: number;
    loading: boolean;
    error: string | null;
}

/**
 * 统计数据 Hook
 * 获取周统计、月统计、总摄入量和完成率
 */
export function useStats(userId: string | undefined, dailyGoal: number): StatsState {
    const [weeklyData, setWeeklyData] = useState<DayStats[]>([]);
    const [monthlyData, setMonthlyData] = useState<DayStats[]>([]);
    const [totalVolume, setTotalVolume] = useState(0);
    const [completionRate, setCompletionRate] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // 获取过去 30 天的数据
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const { data, error: fetchError } = await supabase
                .from('water_logs')
                .select('amount, created_at')
                .eq('user_id', userId)
                .gte('created_at', thirtyDaysAgo.toISOString())
                .order('created_at', { ascending: true });

            if (fetchError) throw fetchError;

            // 处理周数据
            const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const weekMap = new Map<string, number>();
            const today = new Date();

            // 初始化过去 7 天
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);
                const dayName = weekDays[date.getDay()];
                weekMap.set(`${date.getMonth()}-${date.getDate()}-${dayName}`, 0);
            }

            // 处理月数据
            const weekTotals = [0, 0, 0, 0];

            // 统计数据
            let total = 0;
            let daysWithGoalMet = 0;
            const dailyTotals = new Map<string, number>();

            (data || []).forEach((log) => {
                const date = new Date(log.created_at);
                const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

                // 累加每日总量
                dailyTotals.set(dateKey, (dailyTotals.get(dateKey) || 0) + log.amount);
                total += log.amount;

                // 周数据
                const daysSinceToday = Math.floor(
                    (today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
                );
                if (daysSinceToday < 7) {
                    const dayName = weekDays[date.getDay()];
                    const key = `${date.getMonth()}-${date.getDate()}-${dayName}`;
                    weekMap.set(key, (weekMap.get(key) || 0) + log.amount);
                }

                // 月数据（按周分组）
                const weekIndex = Math.floor(daysSinceToday / 7);
                if (weekIndex < 4) {
                    weekTotals[3 - weekIndex] += log.amount;
                }
            });

            // 计算完成率
            dailyTotals.forEach((amount) => {
                if (amount >= dailyGoal) {
                    daysWithGoalMet++;
                }
            });
            const rate = dailyTotals.size > 0
                ? Math.round((daysWithGoalMet / dailyTotals.size) * 100)
                : 0;

            // 转换周数据格式
            const weekArray: DayStats[] = [];
            weekMap.forEach((ml, key) => {
                const dayName = key.split('-')[2];
                weekArray.push({ name: dayName, ml });
            });

            // 月数据格式
            const monthArray: DayStats[] = weekTotals.map((ml, i) => ({
                name: `W${i + 1}`,
                ml,
            }));

            setWeeklyData(weekArray);
            setMonthlyData(monthArray);
            setTotalVolume(total);
            setCompletionRate(rate);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }, [userId, dailyGoal]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return {
        weeklyData,
        monthlyData,
        totalVolume,
        completionRate,
        loading,
        error,
    };
}
