'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { authService } from '@/services/api';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [state, setState] = useState({ done: false, error: '' });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') || '');
    window.history.replaceState(null, '', '/reset-password'); // keep the token out of history
  }, []);

  const onSubmit = async ({ password }) => {
    try {
      await authService.resetPassword({ token, password });
      setState({ done: true, error: '' });
    } catch (err) {
      setState({
        done: false,
        error: err?.response?.data?.message || 'Your password could not be changed. Please try again.',
      });
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <h1 className="font-editorial text-4xl font-semibold">Choose a new password</h1>
      {state.done ? (
        <>
          <p className="mt-4">Your password is changed.</p>
          <Link href="/login" className="btn btn-primary mt-6">
            Sign in
          </Link>
        </>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
          <div>
            <label htmlFor="new-password" className="field-label">
              New password, at least 8 characters
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              {...register('password', {
                required: 'Please enter a new password.',
                minLength: { value: 8, message: 'Use at least 8 characters.' },
              })}
              className="field"
            />
          </div>
          {(errors.password || state.error) && (
            <p role="alert" className="text-sm text-red-700">
              {errors.password?.message || state.error}{' '}
              {state.error && (
                <Link href="/forgot-password" className="underline">
                  Request a new link
                </Link>
              )}
            </p>
          )}
          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? 'Saving…' : 'Save password'}
          </button>
        </form>
      )}
    </div>
  );
}
