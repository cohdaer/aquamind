import { useState, useEffect, useCallback } from 'react';
import { supabase, WaterLogRecord } from '../lib/supabase';
import { WaterLog } from '../types';

interface WaterLogsState {
    logs: WaterLog[];
    todayTotal: number;
    loading: boolean;
    error: string | null;
}

interface WaterLogsActions {
    addLog: (amount: number, beverage?: string, icon?: string) => Promise<{ error: Error | null }>;
    deleteLog: (id: string) => Promise<{ error: Error | null }>;
    refreshLogs: () => Promise<void>;
}

/**
 * 将数据库记录转换为前端格式
 */
function recordToLog(record: WaterLogRecord): WaterLog {
    return {
        id: record.id,
        amount: record.amount,
        beverage: record.beverage,
        timestamp: new Date(record.created_at),
        icon: record.icon,
    };
}

/**
 * 饮水记录 Hook
 * 处理饮水记录的增删查，以及今日摄入量计算
 */
export function useWaterLogs(userId: string | undefined): WaterLogsState & WaterLogsActions {
    const [logs, setLogs] = useState<WaterLog[]>([]);
    const [todayTotal, setTodayTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * 获取今日开始时间（本地时区）
     */
    const getTodayStart = useCallback(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    }, []);

    /**
     * 获取饮水记录
     */
    const fetchLogs = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // 获取最近的记录（最多 50 条）
            const { data, error: fetchError } = await supabase
                .from('water_logs')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(50);

            if (fetchError) throw fetchError;

            const waterLogs = (data || []).map(recordToLog);
            setLogs(waterLogs);

            // 计算今日总量
            const todayStart = getTodayStart();
            const todayLogs = (data || []).filter(
                (log) => log.created_at >= todayStart
            );
            const total = todayLogs.reduce((sum, log) => sum + log.amount, 0);
            setTodayTotal(total);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }, [userId, getTodayStart]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    /**
     * 添加饮水记录
     */
    const addLog = async (
        amount: number,
        beverage: string = '矿泉水',
        icon: string = 'water'
    ) => {
        if (!userId) return { error: new Error('用户未登录') };

        try {
            const { data, error: insertError } = await supabase
                .from('water_logs')
                .insert({
                    user_id: userId,
                    amount,
                    beverage,
                    icon,
                })
                .select()
                .single();

            if (insertError) throw insertError;

            // 更新本地状态
            const newLog = recordToLog(data);
            setLogs((prev) => [newLog, ...prev]);
            setTodayTotal((prev) => prev + amount);

            return { error: null };
        } catch (err) {
            return { error: err as Error };
        }
    };

    /**
     * 删除饮水记录
     */
    const deleteLog = async (id: string) => {
        if (!userId) return { error: new Error('用户未登录') };

        try {
            // 先找到要删除的记录
            const logToDelete = logs.find((log) => log.id === id);

            const { error: deleteError } = await supabase
                .from('water_logs')
                .delete()
                .eq('id', id);

            if (deleteError) throw deleteError;

            // 更新本地状态
            setLogs((prev) => prev.filter((log) => log.id !== id));

            // 如果是今日记录，更新今日总量
            if (logToDelete) {
                const todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);
                if (logToDelete.timestamp >= todayStart) {
                    setTodayTotal((prev) => prev - logToDelete.amount);
                }
            }

            return { error: null };
        } catch (err) {
            return { error: err as Error };
        }
    };

    /**
     * 刷新记录
     */
    const refreshLogs = async () => {
        await fetchLogs();
    };

    return {
        logs,
        todayTotal,
        loading,
        error,
        addLog,
        deleteLog,
        refreshLogs,
    };
}
