import { useState, useEffect, useCallback } from 'react';
import { supabase, Profile } from '../lib/supabase';

interface ProfileState {
    profile: Profile | null;
    loading: boolean;
    error: string | null;
}

interface ProfileActions {
    updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
    refreshProfile: () => Promise<void>;
}

/**
 * 用户资料 Hook
 * 获取和更新用户资料（用户名、每日目标、预设杯量等）
 */
export function useProfile(userId: string | undefined): ProfileState & ProfileActions {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * 获取用户资料
     */
    const fetchProfile = useCallback(async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (fetchError) {
                // 如果资料不存在，创建默认资料
                if (fetchError.code === 'PGRST116') {
                    const { data: newProfile, error: insertError } = await supabase
                        .from('profiles')
                        .insert({
                            id: userId,
                            user_name: '用户',
                            daily_goal: 2000,
                            presets: [200, 350, 500],
                            streak_days: 0,
                        })
                        .select()
                        .single();

                    if (insertError) throw insertError;
                    setProfile(newProfile);
                } else {
                    throw fetchError;
                }
            } else {
                setProfile(data);
            }
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    /**
     * 更新用户资料
     */
    const updateProfile = async (updates: Partial<Profile>) => {
        if (!userId) return { error: new Error('用户未登录') };

        try {
            const { error: updateError } = await supabase
                .from('profiles')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', userId);

            if (updateError) throw updateError;

            // 更新本地状态
            setProfile((prev) => prev ? { ...prev, ...updates } : null);
            return { error: null };
        } catch (err) {
            return { error: err as Error };
        }
    };

    /**
     * 刷新用户资料
     */
    const refreshProfile = async () => {
        await fetchProfile();
    };

    return {
        profile,
        loading,
        error,
        updateProfile,
        refreshProfile,
    };
}
