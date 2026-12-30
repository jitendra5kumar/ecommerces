'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { inquiryService } from '@/services/api';

export function ContactForm() {
  const [state, setState] = useState({ sent: false, error: '' });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await inquiryService.create(values);
      setState({ sent: true, error: '' });
    } catch (err) {
      setState({
        sent: false,
        error: err?.response?.data?.message || 'Your message was not sent. Please try again.',
      });
    }
  };

  if (state.sent) {
    return (
      <p role="status" className="bg-white border border-beige p-6">
        Thank you. Your message has reached us and we will reply by email.
      </p>
    );
  }

  const fields = [
    { name: 'name', label: 'Your name', autoComplete: 'name', rules: { required: 'Please enter your name.' } },
    {
      name: 'email',
      label: 'Email address',
      type: 'email',
      autoComplete: 'email',
      rules: {
        required: 'Please enter your email.',
        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Please check that email address.' },
      },
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 bg-white border border-beige p-6 sm:p-8">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`contact-${f.name}`} className="field-label">
            {f.label}
          </label>
          <input
            id={`contact-${f.name}`}
            type={f.type || 'text'}
            autoComplete={f.autoComplete}
            {...register(f.name, f.rules)}
            className="field"
          />
          <p role="alert" className="text-sm text-red-700 mt-1">
            {errors[f.name]?.message}
          </p>
        </div>
      ))}
      <div>
        <label htmlFor="contact-message" className="field-label">
          Message. Include your order number if you have one.
        </label>
        <textarea
          id="contact-message"
          rows={5}
          maxLength={4000}
          {...register('message', { required: 'Please write a message.' })}
          className="field"
        />
        <p role="alert" className="text-sm text-red-700 mt-1">
          {errors.message?.message || state.error}
        </p>
      </div>
      <button type="submit" disabled={isSubmitting} className="btn btn-primary min-h-12">
        {isSubmitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
