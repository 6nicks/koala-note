import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, ApiError, AuthenticationError } from '../utils/api';

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
  on401?: () => void;
}

interface UseApiReturn {
  data: any;
  error: Error | null;
  isLoading: boolean;
  execute: (apiCall: () => Promise<any>) => Promise<any>;
  reset: () => void;
}

/**
 * useApi Hook
 *
 * 提供统一的API调用接口，自动处理401错误、加载状态和错误处理
 *
 * @example
 * const { data, error, isLoading, execute } = useApi({
 *   onSuccess: (data) => console.log('Success:', data),
 *   onError: (error) => console.error('Error:', error),
 *   on401: () => console.log('Unauthorized'),
 * });
 *
 * // 调用API
 * const notes = await execute(() => notesApi.getAll());
 */
export const useApi = (options: UseApiOptions = {}): UseApiReturn => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  /**
   * 执行API调用
   * @param apiCall - 返回Promise的API调用函数
   * @returns API返回的数据
   */
  const execute = useCallback(async (apiCall: () => Promise<any>) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      setData(result);
      options.onSuccess?.(result);
      return result;
    } catch (err: any) {
      setError(err);

      // 处理401错误 - api.ts已经处理了自动跳转，这里可以添加额外的处理
      if (err instanceof AuthenticationError || err.status === 401) {
        options.on401?.();
      }

      // 调用自定义错误处理
      if (options.onError) {
        options.onError(err);
      }

      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [options]);

  /**
   * 重置状态
   */
  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    data,
    error,
    isLoading,
    execute,
    reset,
  };
};

/**
 * useApiWithRetry Hook
 *
 * 在useApi基础上添加自动重试功能
 */
interface UseApiWithRetryOptions extends UseApiOptions {
  maxRetries?: number;
  retryDelay?: number;
}

export const useApiWithRetry = (
  options: UseApiWithRetryOptions = {}
): UseApiReturn => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    maxRetries = 3,
    retryDelay = 1000,
    onSuccess,
    onError,
    on401,
  } = options;

  const router = useRouter();

  const execute = useCallback(
    async (apiCall: () => Promise<any>, retryCount = 0): Promise<any> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await apiCall();
        setData(result);
        onSuccess?.(result);
        setIsLoading(false);
        return result;
      } catch (err: any) {
        setError(err);

        // 处理401错误 - 不重试
        if (err instanceof AuthenticationError || err.status === 401) {
          setIsLoading(false);
          on401?.();
          throw err;
        }

        // 网络错误或服务器错误，自动重试
        if (retryCount < maxRetries) {
          console.log(`Retrying... (${retryCount + 1}/${maxRetries})`);
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
          return execute(apiCall, retryCount + 1);
        }

        // 达到最大重试次数
        setIsLoading(false);
        onError?.(err);
        throw err;
      }
    },
    [maxRetries, retryDelay, onSuccess, onError, on401]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    data,
    error,
    isLoading,
    execute,
    reset,
  };
};
