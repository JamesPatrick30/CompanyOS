
'use client';

import type { CreateOrgDto } from '@repo/types';
import { createOnboardingOrganization, createOrganization } from '../../api/orgs';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    Loader2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const companySizes = [
    { value: 'SIZE_1_10', label: '1–10 employees', description: 'Small team' },
    { value: 'SIZE_10_50', label: '11–50 employees', description: 'Growing business' },
    { value: 'SIZE_50_200', label: '51–200 employees', description: 'Established company' },
    { value: 'SIZE_200_PLUS', label: '200+ employees', description: 'Large organization' },
] as const;

const industries = [
    'Technology',
    'Healthcare',
    'Finance',
    'Education',
    'Manufacturing',
    'Retail',
    'Construction',
    'Marketing',
    'Hospitality',
    'Other',
];

export default function OnboardPage() {
    const router = useRouter();

    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState<CreateOrgDto>({
        name: '',
        description: '',
        industry: '',
        companySize: undefined,
    });

    const updateForm = (field: keyof CreateOrgDto, value: string) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const nextStep = () => {
        setError('');

        if (step === 0) {
            if (!form.name.trim()) {
                setError('Please enter your company name.');
                return;
            }

            if (!form.industry) {
                setError('Please select an industry.');
                return;
            }
        }

        if (step === 1 && !form.companySize) {
            setError('Please select your company size.');
            return;
        }

        setStep((prev) => Math.min(prev + 1, 2));
    };

    const handleCreateOrganization = async () => {
        setLoading(true);
        setError('');

        try {
            await createOnboardingOrganization(form);

            router.replace('/dashboard');
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to create your organization.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-2xl">

                {/* Header */}
                <div className="text-center mb-10">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
                        <Building2 size={28} />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        Set up your organization
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Let's get your company ready for CompanyOS.
                    </p>
                </div>

                {/* Progress */}
                <div className="mb-8 flex items-center gap-3">
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className={`h-2 flex-1 rounded-full transition-colors ${
                                item <= step
                                    ? 'bg-blue-600'
                                    : 'bg-gray-200'
                            }`}
                        />
                    ))}
                </div>

                {/* Form */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

                    {step === 0 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Company information
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Tell us a little about your organization.
                                </p>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Company name *
                                </label>
                                <input
                                    value={form.name}
                                    onChange={(e) => updateForm('name', e.target.value)}
                                    placeholder="e.g. Acme Corporation"
                                    maxLength={100}
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Industry *
                                </label>
                                <select
                                    value={form.industry}
                                    onChange={(e) => updateForm('industry', e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">Select your industry</option>
                                    {industries.map((industry) => (
                                        <option key={industry} value={industry}>
                                            {industry}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Description
                                </label>
                                <textarea
                                    value={form.description ?? ''}
                                    onChange={(e) => updateForm('description', e.target.value)}
                                    placeholder="What does your company do?"
                                    rows={4}
                                    maxLength={500}
                                    className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    How big is your company?
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    This helps us understand your organization's size.
                                </p>
                            </div>

                            <div className="space-y-3">
                                {companySizes.map((size) => (
                                    <button
                                        type="button"
                                        key={size.value}
                                        onClick={() =>
                                            updateForm(
                                                'companySize',
                                                size.value
                                            )
                                        }
                                        className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                                            form.companySize === size.value
                                                ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                                                : 'border-gray-200 hover:border-gray-400'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Users className="text-gray-500" size={20} />
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {size.label}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {size.description}
                                                </p>
                                            </div>
                                        </div>

                                        {form.companySize === size.value && (
                                            <Check className="text-blue-600" size={20} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Review your organization
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Make sure everything looks correct.
                                </p>
                            </div>

                            <div className="space-y-4 rounded-xl bg-gray-50 p-5">
                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                        Company name
                                    </p>
                                    <p className="mt-1 font-semibold text-gray-900">
                                        {form.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                        Industry
                                    </p>
                                    <p className="mt-1 font-semibold text-gray-900">
                                        {form.industry}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                        Company size
                                    </p>
                                    <p className="mt-1 font-semibold text-gray-900">
                                        {companySizes.find(
                                            (size) => size.value === String(form.companySize)
                                        )?.label}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                        Description
                                    </p>
                                    <p className="mt-1 text-gray-700">
                                        {form.description || 'No description provided'}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                                <p className="text-sm text-blue-800">
                                    Your organization will be created with you as its owner.
                                    You can invite employees and configure departments later.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <p role="alert" className="mt-5 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6">
                        <button
                            type="button"
                            disabled={step === 0 || loading}
                            onClick={() => {
                                setError('');
                                setStep((prev) => prev - 1);
                            }}
                            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:invisible"
                        >
                            <ArrowLeft size={18} />
                            Back
                        </button>

                        {step < 2 ? (
                            <button
                                type="button"
                                onClick={nextStep}
                                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                Continue
                                <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled={loading}
                                onClick={handleCreateOrganization}
                                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        Create organization
                                        <Check size={18} />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                <p className="mt-6 text-center text-sm text-gray-400">
                    You can update your organization settings anytime.
                </p>
            </div>
        </main>
    );
}
