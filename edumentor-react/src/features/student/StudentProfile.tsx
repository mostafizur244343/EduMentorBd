import React, { useEffect, useState } from 'react';
import {
    User,
    Mail,
    Calendar,
    ShieldCheck,
    Save,
    School,
    BookOpen,
    Phone
} from 'lucide-react';
import studentService from '../../services/student.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';

const StudentProfile: React.FC = () => {
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const loadProfile = async () => {
        setIsLoading(true);
        try {
            const data = await studentService.getProfile();
            setProfile(data);
        } catch (error) {
            toast.error('Failed to load profile');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const updateData = {
                schoolName: profile.schoolName,
                guardianPhone: profile.guardianPhone,
                collegeName: profile.collegeName,
                guardianName: profile.guardianName,
                classLevel: profile.classLevel
            };
            await studentService.updateProfile(updateData);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-indigo-600/30">
                    {profile.fullName[0]}
                </div>
                <div>
                    <h1 className="text-3xl font-black text-white">{profile.fullName}</h1>
                    <p className="text-slate-500 font-bold flex items-center gap-2 mt-1 uppercase tracking-widest text-xs">
                        <ShieldCheck size={14} className="text-indigo-400" /> Student Account
                    </p>
                </div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass-card p-8 space-y-6">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2 mb-4">
                            <User size={16} /> Personal Information
                        </h3>

                        <Input
                            label="Full Name"
                            value={profile.fullName}
                            disabled
                            icon={User}
                        />

                        <Input
                            label="Email Address"
                            value={profile.email}
                            disabled
                            icon={Mail}
                        />

                        <Input
                            label="Guardian Name"
                            value={profile.guardianName}
                            onChange={(e) => setProfile({ ...profile, guardianName: e.target.value })}
                            placeholder="Enter guardian's name"
                        />

                        <Input
                            label="Guardian Phone"
                            value={profile.guardianPhone}
                            onChange={(e) => setProfile({ ...profile, guardianPhone: e.target.value })}
                            icon={Phone}
                            placeholder="017XXXXXXXX"
                        />
                    </div>

                    <div className="glass-card p-8 space-y-6">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2 mb-4">
                            <School size={16} /> Academic Information
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Class/Level"
                                value={profile.classLevel}
                                onChange={(e) => setProfile({ ...profile, classLevel: e.target.value })}
                                placeholder="e.g. Class 10"
                            />
                            <Input
                                label="Board"
                                value={profile.board}
                                disabled
                                icon={BookOpen}
                            />
                        </div>

                        <Input
                            label="School Name"
                            value={profile.schoolName}
                            onChange={(e) => setProfile({ ...profile, schoolName: e.target.value })}
                            placeholder="Name of your school"
                        />

                        <Input
                            label="College Name"
                            value={profile.collegeName}
                            onChange={(e) => setProfile({ ...profile, collegeName: e.target.value })}
                            placeholder="Name of your college (if applicable)"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Exam Year"
                                value={profile.examYear}
                                disabled
                                icon={Calendar}
                            />
                            <Input
                                label="Roll Number"
                                value={profile.studentId}
                                disabled
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <Button
                        type="submit"
                        isLoading={isSaving}
                        className="px-12 h-14 rounded-2xl text-lg font-bold shadow-xl shadow-indigo-600/20"
                    >
                        <Save size={20} className="mr-2" /> Save Profile Changes
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default StudentProfile;
