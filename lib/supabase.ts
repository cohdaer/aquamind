import { createClient } from '@supabase/supabase-js';

// 从环境变量获取 Supabase 配置
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('缺少 Supabase 配置，请检查 .env.local 文件');
}

/**
 * Supabase 客户端实例
 * 用于前端与 Supabase 后端通信
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库表类型定义
export interface Profile {
    id: string;
    user_name: string;
    daily_goal: number;
    presets: number[];
    streak_days: number;
    created_at: string;
    updated_at: string;
}

export interface WaterLogRecord {
    id: string;
    user_id: string;
    amount: number;
    beverage: string;
    icon: string;
    created_at: string;
}
