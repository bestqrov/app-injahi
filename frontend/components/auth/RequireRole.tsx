'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { UserRole } from '@/types';

interface RequireRoleProps {
    children: React.ReactNode;
    allowedRoles: UserRole[];
}

export function RequireRole({ children, allowedRoles }: RequireRoleProps) {
    const router = useRouter();
    const { user, isLoading, isAuthenticated } = useAuth();
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch by only rendering after mount
    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted && !isLoading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (user && !allowedRoles.includes(user.role)) {
                // Redirect to appropriate dashboard
                if (user.role === 'ADMIN') {
                    router.push('/admin');
                } else if (user.role === 'SECRETARY') {
                    router.push('/secretary');
                }
            }
        }
    }, [mounted, user, isLoading, isAuthenticated, allowedRoles, router]);

    // Show loading on server and initial client render
    if (!mounted || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
        return null;
    }

    return <>{children}</>;
}
