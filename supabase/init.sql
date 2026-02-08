-- ============================================
-- AquaMind Supabase 数据库初始化脚本
-- 请在 Supabase Dashboard -> SQL Editor 中执行
-- ============================================

-- 1. 创建用户资料表 (profiles)
-- 用于存储用户的个人设置：昵称、每日目标、预设杯量等
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  user_name TEXT DEFAULT '用户',
  daily_goal INTEGER DEFAULT 2000,
  presets INTEGER[] DEFAULT '{200, 350, 500}',
  streak_days INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 创建饮水记录表 (water_logs)
-- 用于存储用户的饮水记录
CREATE TABLE IF NOT EXISTS water_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount INTEGER NOT NULL,
  beverage TEXT DEFAULT '矿泉水',
  icon TEXT DEFAULT 'water',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 创建索引以提升查询性能
CREATE INDEX IF NOT EXISTS idx_water_logs_user_id ON water_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_water_logs_created_at ON water_logs(created_at);

-- 4. 启用 RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;

-- 5. 创建 profiles 表的 RLS 策略
-- 用户只能查看和修改自己的资料
CREATE POLICY "用户可以查看自己的资料" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "用户可以插入自己的资料" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "用户可以更新自己的资料" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- 6. 创建 water_logs 表的 RLS 策略
-- 用户只能查看和操作自己的饮水记录
CREATE POLICY "用户可以查看自己的记录" ON water_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "用户可以插入自己的记录" ON water_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户可以删除自己的记录" ON water_logs
  FOR DELETE USING (auth.uid() = user_id);

-- 7. 创建触发器：新用户注册时自动创建 profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, user_name, daily_goal, presets, streak_days)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', '用户'),
    2000,
    '{200, 350, 500}',
    0
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 删除已存在的触发器（如果有）
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 创建触发器
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 执行完成！
-- 现在可以回到前端应用进行测试
-- ============================================
