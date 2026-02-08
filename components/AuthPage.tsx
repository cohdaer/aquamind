import React, { useState } from 'react';
import { Icons } from './Icons';

interface AuthPageProps {
    onSignIn: (email: string, password: string) => Promise<{ error: Error | null }>;
    onSignUp: (email: string, password: string) => Promise<{ error: Error | null }>;
}

/**
 * 登录/注册页面
 * 提供邮箱密码登录和新用户注册功能
 */
const AuthPage: React.FC<AuthPageProps> = ({ onSignIn, onSignUp }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        // 表单验证
        if (!email || !password) {
            setError('请填写邮箱和密码');
            return;
        }

        if (isSignUp && password !== confirmPassword) {
            setError('两次输入的密码不一致');
            return;
        }

        if (password.length < 6) {
            setError('密码至少需要 6 个字符');
            return;
        }

        setLoading(true);

        try {
            if (isSignUp) {
                const { error } = await onSignUp(email, password);
                if (error) {
                    setError(error.message);
                } else {
                    setSuccess('注册成功！请检查邮箱进行验证。');
                    setIsSignUp(false);
                }
            } else {
                const { error } = await onSignIn(email, password);
                if (error) {
                    setError(error.message);
                }
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-bg-dark px-6 py-12">
            {/* 背景装饰 */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 opacity-30 overflow-hidden">
                <div className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]"></div>
                <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-900/10 blur-[100px]"></div>
            </div>

            {/* Logo 和标题 */}
            <div className="flex flex-col items-center mb-12 relative z-10">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center mb-6 shadow-glow">
                    <Icons.Droplets className="text-white" size={40} />
                </div>
                <h1 className="text-3xl font-extrabold text-white mb-2">AquaMind</h1>
                <p className="text-slate-400 text-sm">智能饮水追踪助手</p>
            </div>

            {/* 登录/注册表单 */}
            <div className="relative z-10 w-full max-w-sm mx-auto">
                <div className="rounded-3xl bg-bg-card border border-white/10 p-8 shadow-2xl">
                    <h2 className="text-xl font-bold text-white mb-6 text-center">
                        {isSignUp ? '创建账户' : '欢迎回来'}
                    </h2>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {/* 邮箱输入 */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm text-slate-400 font-medium ml-1">邮箱地址</label>
                            <div className="relative">
                                <Icons.User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="example@email.com"
                                    className="w-full bg-bg-dark border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors"
                                />
                            </div>
                        </div>

                        {/* 密码输入 */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm text-slate-400 font-medium ml-1">密码</label>
                            <div className="relative">
                                <Icons.Settings className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-bg-dark border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors"
                                />
                            </div>
                        </div>

                        {/* 确认密码（仅注册） */}
                        {isSignUp && (
                            <div className="flex flex-col gap-2">
                                <label className="text-sm text-slate-400 font-medium ml-1">确认密码</label>
                                <div className="relative">
                                    <Icons.CheckCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-bg-dark border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                            </div>
                        )}

                        {/* 错误提示 */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm text-center">
                                {error}
                            </div>
                        )}

                        {/* 成功提示 */}
                        {success && (
                            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-emerald-400 text-sm text-center">
                                {success}
                            </div>
                        )}

                        {/* 提交按钮 */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-primary rounded-xl text-white font-bold shadow-lg hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Icons.Refresh className="animate-spin" size={18} />
                                    处理中...
                                </span>
                            ) : isSignUp ? (
                                '注册'
                            ) : (
                                '登录'
                            )}
                        </button>
                    </form>

                    {/* 切换登录/注册 */}
                    <div className="mt-6 text-center">
                        <button
                            onClick={() => {
                                setIsSignUp(!isSignUp);
                                setError(null);
                                setSuccess(null);
                            }}
                            className="text-slate-400 text-sm hover:text-primary transition-colors"
                        >
                            {isSignUp ? '已有账户？点击登录' : '没有账户？点击注册'}
                        </button>
                    </div>
                </div>

                {/* 版本信息 */}
                <p className="text-center text-slate-600 text-xs mt-8 uppercase tracking-widest">
                    AquaMind v2.4.0
                </p>
            </div>
        </div>
    );
};

export default AuthPage;
