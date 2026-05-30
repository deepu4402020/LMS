'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/Card';

export default function ApplyLoan() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [panNumber, setPanNumber] = useState('');
  const [dob, setDob] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');
  const [employmentMode, setEmploymentMode] = useState('Salaried');
  const [salarySlip, setSalarySlip] = useState<File | null>(null);
  const [loanAmount, setLoanAmount] = useState<number>(100000);
  const [tenureDays, setTenureDays] = useState<number>(180);

  // Derived
  const interestRate = 12;
  const simpleInterest = (loanAmount * interestRate * tenureDays) / (365 * 100);
  const totalRepayment = loanAmount + simpleInterest;

  const nextStep = () => {
    setError('');
    // Client side BRE checks before advancing to save time
    if (step === 1) {
      if (!panNumber || !dob || !monthlySalary) return setError('Please fill all fields');
      const age = (Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if (age < 23 || age > 50) return setError('Age must be between 23 and 50');
      if (Number(monthlySalary) < 25000) return setError('Salary must be at least ₹25,000');
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panNumber)) return setError('Invalid PAN format');
      if (employmentMode === 'Unemployed') return setError('Applicant cannot be Unemployed');
    }
    if (step === 2) {
      if (!salarySlip) return setError('Please upload a salary slip');
      if (salarySlip.size > 5 * 1024 * 1024) return setError('File size must be less than 5MB');
      const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowed.includes(salarySlip.type)) return setError('Only PDF, JPG, PNG allowed');
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('panNumber', panNumber);
    formData.append('dob', dob);
    formData.append('monthlySalary', monthlySalary);
    formData.append('employmentMode', employmentMode);
    formData.append('loanAmount', loanAmount.toString());
    formData.append('tenureDays', tenureDays.toString());
    if (salarySlip) formData.append('salarySlip', salarySlip);

    try {
      await api.post('/loans/apply', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Apply for a Loan</h1>
        <p className="text-secondary mt-1">Complete the steps below to submit your application.</p>
      </div>

      <div className="flex items-center space-x-4 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${step >= s ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>
              {s}
            </div>
            {s < 3 && <div className={`w-12 h-1 mx-2 rounded ${step > s ? 'bg-primary' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Personal Details'}
            {step === 2 && 'Upload Documents'}
            {step === 3 && 'Loan Configuration'}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'We need some basic information to check your eligibility.'}
            {step === 2 && 'Please upload your latest salary slip.'}
            {step === 3 && 'Adjust the sliders to configure your loan.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <div className="p-3 bg-error/10 border border-error/20 text-error rounded-lg text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="pan">PAN Number</Label>
                <Input id="pan" value={panNumber} onChange={(e) => setPanNumber(e.target.value.toUpperCase())} placeholder="ABCDE1234F" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Monthly Salary (₹)</Label>
                <Input id="salary" type="number" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} placeholder="50000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employment">Employment Mode</Label>
                <select
                  id="employment"
                  value={employmentMode}
                  onChange={(e) => setEmploymentMode(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-border bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <option value="Salaried">Salaried</option>
                  <option value="Self-Employed">Self-Employed</option>
                  <option value="Unemployed">Unemployed</option>
                </select>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-2">
              <Label>Salary Slip (PDF/JPG/PNG, Max 5MB)</Label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-gray-50 transition-colors">
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="file-upload"
                  onChange={(e) => setSalarySlip(e.target.files?.[0] || null)}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  </div>
                  <span className="text-sm font-medium text-primary">Click to upload</span>
                  <span className="text-xs text-secondary mt-1">{salarySlip ? salarySlip.name : 'or drag and drop'}</span>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Loan Amount</Label>
                  <span className="font-semibold text-primary">₹{loanAmount.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max="500000"
                  step="10000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-secondary">
                  <span>₹50K</span>
                  <span>₹5L</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Tenure (Days)</Label>
                  <span className="font-semibold text-primary">{tenureDays} days</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="365"
                  step="1"
                  value={tenureDays}
                  onChange={(e) => setTenureDays(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-secondary">
                  <span>30</span>
                  <span>365</span>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-border">
                <h4 className="font-medium mb-4 text-foreground">Repayment Summary</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary">Principal Amount</span>
                    <span className="font-medium">₹{loanAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Interest Rate (Fixed)</span>
                    <span className="font-medium">12% p.a.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Total Interest</span>
                    <span className="font-medium text-warning">₹{Math.round(simpleInterest).toLocaleString()}</span>
                  </div>
                  <div className="pt-3 border-t border-border flex justify-between font-bold text-lg">
                    <span className="text-foreground">Total Repayment</span>
                    <span className="text-primary">₹{Math.round(totalRepayment).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t border-border pt-6">
          <Button variant="outline" onClick={prevStep} disabled={step === 1 || loading}>
            Back
          </Button>
          {step < 3 ? (
            <Button onClick={nextStep}>Next Step</Button>
          ) : (
            <Button onClick={handleSubmit} isLoading={loading}>Submit Application</Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
