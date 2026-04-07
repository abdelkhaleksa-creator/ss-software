import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  UserCheck, 
  Calendar, 
  HeartPulse, 
  GraduationCap, 
  Search, 
  Bell, 
  User,
  Plus,
  ArrowLeft,
  Phone,
  Clock,
  FileText,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Settings,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  Activity as ActivityIcon,
  Smile,
  Frown,
  Meh,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Stethoscope,
  Download,
  Info,
  MessageSquare,
  ExternalLink,
  ClipboardList,
  Users2,
  Handshake,
  Image as ImageIcon,
  TrendingUp,
  Filter,
  Trash2,
  Edit3,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

// --- Types ---
type Section = 'dashboard' | 'support' | 'activities' | 'health' | 'parents' | 'education' | 'stats' | 'settings';

interface Student {
  id: string;
  massarCode: string;
  lastName: string;
  firstName: string;
  gender: string;
  birthDate: string;
  birthPlace: string;
  grade: string;
  section: string;
  psychologicalState?: 'stable' | 'anxious' | 'depressed';
  healthStatus?: string;
  absences?: number;
}

interface Session {
  id: string;
  studentId: string;
  date: string;
  type: 'psychological' | 'social' | 'educational';
  category: string;
  notes: string;
  outcome: string;
}

interface Activity {
  id: string;
  title: string;
  date: string;
  targetGroup: string;
  resources: string;
  participantsCount: number;
  impactScore: number; // 1-5
  status: 'planned' | 'completed' | 'archived';
  type: 'life-skills' | 'solidarity' | 'cultural' | 'sports';
}

interface Communication {
  id: string;
  studentId: string;
  parentName: string;
  date: string;
  type: 'phone' | 'meeting' | 'letter';
  result: string;
  followUpRequired: boolean;
}

interface PhoneCall {
  id: string;
  studentId: string;
  parentName: string;
  studentName: string;
  date: string;
  duration: string;
  notes: string;
}

interface Meeting {
  id: string;
  studentId: string;
  parentName: string;
  studentName: string;
  date: string;
  location: string;
  outcome: string;
  notes: string;
}

interface Message {
  id: string;
  studentId: string;
  parentName: string;
  studentName: string;
  date: string;
  channel: string;
  content: string;
}

interface Referral {
  id: string;
  studentId: string;
  to: string; // Doctor, Specialist, Association
  date: string;
  reason: string;
  status: 'pending' | 'completed';
}

// --- Mock Data ---
const initialStudents: Student[] = [
  { id: '1', massarCode: 'G13456789', firstName: 'أمين', lastName: 'العربي', gender: 'ذكر', birthDate: '2012-05-10', birthPlace: 'الرباط', grade: 'السادس ابتدائي', section: 'أ', psychologicalState: 'stable', absences: 2 },
  { id: '2', massarCode: 'G13456790', firstName: 'سارة', lastName: 'بنيس', gender: 'أنثى', birthDate: '2012-08-22', birthPlace: 'سلا', grade: 'السادس ابتدائي', section: 'ب', psychologicalState: 'anxious', absences: 5 },
  { id: '3', massarCode: 'G13456791', firstName: 'ياسين', lastName: 'منصور', gender: 'ذكر', birthDate: '2013-01-15', birthPlace: 'القنيطرة', grade: 'الخامس ابتدائي', section: 'ج', psychologicalState: 'stable', absences: 0 },
];

const initialSessions: Session[] = [
  { id: 's1', studentId: '1', date: '2024-03-20', type: 'social', category: 'عائلي', notes: 'تحسن ملحوظ في التفاعل مع الزملاء', outcome: 'متابعة مستمرة' },
  { id: 's2', studentId: '2', date: '2024-03-22', type: 'psychological', category: 'قلق الامتحانات', notes: 'تعاني من ضغط نفسي بسبب الامتحانات المقبلة', outcome: 'جلسة استرخاء' },
];

const initialActivities: Activity[] = [
  { id: 'a1', title: 'ورشة الثقة بالنفس', date: '2024-04-10', targetGroup: 'المستوى السادس', resources: 'قاعة الأنشطة، أوراق، ملونات', participantsCount: 25, impactScore: 4, status: 'planned', type: 'life-skills' },
  { id: 'a2', title: 'حملة التضامن المدرسي', date: '2024-03-15', targetGroup: 'جميع المستويات', resources: 'ساحة المؤسسة', participantsCount: 120, impactScore: 5, status: 'completed', type: 'solidarity' },
];

const studentGrowth = [
  { name: 'أكتوبر', value: 30 },
  { name: 'نوفمبر', value: 45 },
  { name: 'ديسمبر', value: 40 },
  { name: 'يناير', value: 60 },
  { name: 'فبراير', value: 75 },
  { name: 'مارس', value: 85 },
];

const caseDistribution = [
  { name: 'نفسي', value: 400, color: '#007AFF' },
  { name: 'اجتماعي', value: 300, color: '#34C759' },
  { name: 'صحي', value: 200, color: '#FF9500' },
  { name: 'تربوي', value: 100, color: '#FF3B30' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  
  const [phoneCalls, setPhoneCalls] = useState<PhoneCall[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [showPhoneCallModal, setShowPhoneCallModal] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [showPlanningModal, setShowPlanningModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      `${s.firstName} ${s.lastName}`.includes(searchTerm) || 
      s.massarCode.includes(searchTerm)
    );
  }, [students, searchTerm]);

  const studentSessions = useMemo(() => {
    return selectedStudent ? sessions.filter(s => s.studentId === selectedStudent.id) : [];
  }, [sessions, selectedStudent]);

  return (
    <div className="flex h-screen w-full font-sans overflow-hidden bg-[#F5F5F7]" dir="rtl">
      {/* Sidebar */}
      <aside className="w-72 bg-[#FBFBFD]/80 backdrop-blur-2xl border-l border-gray-200/50 flex flex-col z-20">
        <div className="p-8">
          <h1 className="text-2xl font-bold flex items-center gap-3 text-[#1D1D1F]">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#007AFF] to-[#00C7FF] flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <GraduationCap size={24} />
            </div>
            <span className="tracking-tight">المرافق الاجتماعي</span>
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="الرئيسية" active={activeSection === 'dashboard'} onClick={() => setActiveSection('dashboard')} />
          <SidebarItem icon={<UserCheck size={20} />} label="المواكبة النفسية والاجتماعية" active={activeSection === 'support'} onClick={() => setActiveSection('support')} />
          <SidebarItem icon={<Calendar size={20} />} label="أنشطة الحياة المدرسية" active={activeSection === 'activities'} onClick={() => setActiveSection('activities')} />
          <SidebarItem icon={<HeartPulse size={20} />} label="الصحة المدرسية" active={activeSection === 'health'} onClick={() => setActiveSection('health')} />
          <SidebarItem icon={<Handshake size={20} />} label="التواصل مع الأسر" active={activeSection === 'parents'} onClick={() => setActiveSection('parents')} />
          <SidebarItem icon={<GraduationCap size={20} />} label="الأنشطة الموازية" active={activeSection === 'education'} onClick={() => setActiveSection('education')} />
          <SidebarItem icon={<PieChartIcon size={20} />} label="الإحصائيات" active={activeSection === 'stats'} onClick={() => setActiveSection('stats')} />
          <SidebarItem icon={<Settings size={20} />} label="الإعدادات" active={activeSection === 'settings'} onClick={() => setActiveSection('settings')} />
        </nav>

        <div className="p-6">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 border border-white/20 shadow-sm">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-gray-100 to-gray-200 flex items-center justify-center font-bold text-gray-600 border border-white">أ.خ</div>
            <div className="text-sm">
              <p className="font-bold text-[#1D1D1F]">أحمد خالد</p>
              <p className="text-xs text-gray-500">مختص اجتماعي</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/60 backdrop-blur-xl border-b border-gray-200/50 px-10 py-4 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs font-semibold text-gray-600">الأكاديمية الجهوية للتربية والتكوين - جهة الرباط-سلا-القنيطرة</p>
                <p className="text-xs font-medium text-gray-500">المديرية الإقليمية للرباط - مؤسسة يوسف بن تاشفين</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="البحث عن تلميذ..." 
                  className="w-64 pr-12 pl-5 py-2.5 bg-gray-200/50 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 transition-all border border-transparent focus:bg-white"
                />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-[#1D1D1F]">{currentTime.toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-[10px] text-gray-400 font-medium">{currentTime.toLocaleDateString('ar-MA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10">
          <AnimatePresence mode="wait">
            {activeSection === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-10">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">لوحة التحكم الرئيسية</h2>
                    <p className="text-gray-500 mt-1">نظرة عامة على مؤشرات الأداء والتدخلات</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <StatCard label="إجمالي التلاميذ" value={students.length.toString()} icon={<User size={24} />} trend="+2" color="info" />
                  <StatCard label="الجلسات المنفذة" value={sessions.length.toString()} icon={<MessageSquare size={24} />} trend="+5" color="success" />
                  <StatCard label="الأنشطة المخططة" value={activities.filter(a => a.status === 'planned').length.toString()} icon={<Calendar size={24} />} trend="0" color="warning" />
                  <StatCard label="حالات الغياب المقلقة" value={students.filter(s => (s.absences || 0) > 3).length.toString()} icon={<AlertCircle size={24} />} trend="+1" color="danger" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl text-[#1D1D1F] mb-6">توزيع الحالات حسب نوع الإشكال</h3>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={caseDistribution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} />
                          <YAxis axisLine={false} tickLine={false} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#007AFF" radius={[6, 6, 0, 0]} barSize={50} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl text-[#1D1D1F] mb-6">تنبيهات المتابعة</h3>
                    <div className="space-y-4">
                      <NotificationItem icon={<HeartPulse className="text-red-500" />} title="فحص صحي دوري" desc="المستوى السادس - غداً الساعة 10" />
                      <NotificationItem icon={<Phone className="text-blue-500" />} title="تواصل مع ولي أمر" desc="تلميذ: أمين العربي - غياب متكرر" />
                      <NotificationItem icon={<ExternalLink className="text-orange-500" />} title="إحالة خارجية" desc="سارة بنيس - موعد أخصائي نفسي" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'support' && (
              <motion.div key="support" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">المواكبة النفسية والاجتماعية</h2>
                    <p className="text-gray-500 mt-1">إدارة الجلسات الاستماعية وتصنيف الإشكالات</p>
                  </div>
                  <button className="bg-[#007AFF] text-white px-6 py-2.5 rounded-2xl flex items-center gap-2 font-semibold shadow-lg shadow-blue-500/20">
                    <Plus size={20} />
                    <span>إضافة جلسة جديدة</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                  <div className="lg:col-span-1 glass-card rounded-[2.5rem] overflow-hidden flex flex-col h-[700px]">
                    <div className="p-6 border-b border-gray-100">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input type="text" placeholder="بحث..." className="w-full pr-10 pl-4 py-2 bg-gray-100/50 rounded-xl text-sm focus:outline-none" />
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                      {filteredStudents.map(student => (
                        <StudentListItem 
                          key={student.id} name={`${student.firstName} ${student.lastName}`} 
                          grade={student.section} active={selectedStudent?.id === student.id} 
                          onClick={() => setSelectedStudent(student)} 
                        />
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-3 space-y-8">
                    {selectedStudent ? (
                      <>
                        <div className="glass-card rounded-[2.5rem] p-8 flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center text-2xl font-bold text-blue-400">
                              {selectedStudent.firstName[0]}
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-[#1D1D1F]">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                              <p className="text-gray-500">{selectedStudent.grade} — القسم {selectedStudent.section}</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button 
                              onClick={() => setShowReportModal(true)}
                              className="px-4 py-2 status-info rounded-xl text-xs font-bold hover:opacity-80 transition-opacity"
                            >
                              تقرير التطور
                            </button>
                            <button className="px-4 py-2 status-warning rounded-xl text-xs font-bold">المتابعة الصحية</button>
                          </div>
                        </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Sessions Timeline */}
                            <div className="glass-card rounded-[2.5rem] p-8">
                              <div className="flex justify-between items-center mb-8">
                                <h4 className="font-bold text-lg">سجل الجلسات الاستماعية</h4>
                                <button className="text-sm text-[#007AFF] font-bold hover:bg-blue-50 px-3 py-1.5 rounded-xl transition-colors">إضافة جلسة</button>
                              </div>
                              <div className="space-y-6">
                                {studentSessions.map(session => (
                                  <div key={session.id} className="relative pr-6 pb-6 border-r border-gray-100 last:border-0">
                                    <div className="absolute right-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                                    <div className="flex justify-between items-start mb-1">
                                      <p className="text-[10px] text-gray-400 font-bold">{session.date}</p>
                                      <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">{session.category}</span>
                                    </div>
                                    <h5 className="text-sm font-bold text-[#1D1D1F]">{session.notes}</h5>
                                    <p className="text-xs text-gray-500 mt-1">النتيجة: {session.outcome}</p>
                                  </div>
                                ))}
                                {studentSessions.length === 0 && <p className="text-center text-gray-400 text-sm italic py-10">لا توجد جلسات مسجلة لهذا التلميذ</p>}
                              </div>
                            </div>

                            <div className="space-y-8">
                              {/* Psychological State */}
                              <div className="glass-card rounded-[2.5rem] p-8">
                                <h4 className="font-bold text-lg mb-6">تصنيف الإشكالات</h4>
                                <div className="space-y-4">
                                  <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-xs text-gray-400 font-bold mb-2">الحالة النفسية</p>
                                    <div className="flex gap-4">
                                      <PsychStateIcon state="stable" current={selectedStudent.psychologicalState} />
                                      <PsychStateIcon state="anxious" current={selectedStudent.psychologicalState} />
                                      <PsychStateIcon state="depressed" current={selectedStudent.psychologicalState} />
                                    </div>
                                  </div>
                                  <div className="p-4 bg-gray-50 rounded-2xl">
                                    <p className="text-xs text-gray-400 font-bold mb-2">مؤشر الغياب</p>
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm font-bold">{selectedStudent.absences || 0} أيام غياب</span>
                                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div className={`h-full ${ (selectedStudent.absences || 0) > 3 ? 'bg-red-500' : 'bg-green-500' }`} style={{ width: `${Math.min((selectedStudent.absences || 0) * 10, 100)}%` }}></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Health Calendar / Notifications */}
                              <div className="glass-card rounded-[2.5rem] p-8">
                                <h4 className="font-bold text-lg mb-6 flex items-center gap-2">
                                  <Calendar size={20} className="text-orange-500" />
                                  تقويم المتابعة الصحية
                                </h4>
                                <div className="space-y-4">
                                  <div className="flex items-center gap-4 p-3 bg-orange-50 rounded-2xl border border-orange-100">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-orange-500 shadow-sm">
                                      <Clock size={18} />
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold text-orange-900">فحص العيون القادم</p>
                                      <p className="text-[10px] text-orange-700">15 أبريل 2024 - 09:00 صباحاً</p>
                                    </div>
                                    <div className="mr-auto">
                                      <span className="px-2 py-1 bg-white text-orange-600 text-[8px] font-bold rounded-lg border border-orange-200">تنبيه تلقائي</span>
                                    </div>
                                  </div>
                                  <button className="w-full py-3 text-gray-400 font-bold text-xs border border-dashed border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors">
                                    + جدولة فحص جديد
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                      </>
                    ) : (
                      <div className="h-full glass-card rounded-[3rem] flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-200">
                        <UserCheck size={64} className="opacity-10 mb-4" />
                        <p className="text-lg font-medium">اختر تلميذاً لعرض بطاقته الشاملة</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'activities' && (
              <motion.div key="activities" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">تدبير أنشطة الحياة المدرسية</h2>
                    <p className="text-gray-500 mt-1">تخطيط، تنفيذ، وتقييم الأثر التربوي</p>
                  </div>
                  <button 
                    onClick={() => setShowPlanningModal(true)}
                    className="bg-[#007AFF] text-white px-6 py-2.5 rounded-2xl flex items-center gap-2 font-semibold shadow-lg shadow-blue-500/20 hover:bg-[#0062CC] transition-all"
                  >
                    <Plus size={20} />
                    <span>تخطيط نشاط جديد</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <h3 className="font-bold text-xl text-[#1D1D1F]">الأنشطة الحالية والمخططة</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {activities.map(activity => (
                        <ActivityCard 
                          key={activity.id} 
                          activity={activity} 
                          onAttendance={() => {
                            setSelectedActivity(activity);
                            setShowAttendanceModal(true);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h3 className="font-bold text-xl text-[#1D1D1F]">أرشيف الأنشطة</h3>
                    <div className="glass-card rounded-[2.5rem] p-6 space-y-4">
                      <ArchiveItem title="ورشة الرسم الإبداعي" date="2024/02/10" />
                      <ArchiveItem title="المسابقة الثقافية الكبرى" date="2024/01/25" />
                      <ArchiveItem title="يوم النظافة المدرسي" date="2023/12/15" />
                      <button className="w-full py-3 text-[#007AFF] font-bold text-sm border border-[#007AFF]/20 rounded-2xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
                        <Download size={18} />
                        تصدير الأرشيف PDF
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'health' && (
              <motion.div key="health" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">الصحة المدرسية</h2>
                    <p className="text-gray-500 mt-1">تتبع الحالة الصحية، الفحوصات الدورية، والإحالات</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                      <ExternalLink size={24} className="text-orange-500" />
                      إدارة الإحالات الخارجية
                    </h3>
                    <div className="space-y-4">
                      <ReferralItem to="طبيب العيون" student="ياسين منصور" date="2024/04/05" status="pending" />
                      <ReferralItem to="مركز التربية الدامجة" student="سارة بنيس" date="2024/03/10" status="completed" />
                      <button 
                        onClick={() => setShowReferralModal(true)}
                        className="w-full py-4 bg-gray-50 rounded-2xl text-gray-400 font-bold text-sm border border-dashed border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
                      >
                        <Plus size={18} />
                        إنشاء إحالة جديدة
                      </button>
                    </div>
                  </div>

                  <div className="glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                      <HeartPulse size={24} className="text-red-500" />
                      الفحوصات الدورية
                    </h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold">فحص الأسنان</p>
                          <p className="text-[10px] text-gray-400">المستوى الأول - 2024/04/10</p>
                        </div>
                        <span className="px-2 py-1 bg-white text-blue-600 text-[10px] font-bold rounded-lg border border-gray-100">مخطط</span>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold">قياس حدة البصر</p>
                          <p className="text-[10px] text-gray-400">المستوى السادس - 2024/03/15</p>
                        </div>
                        <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-lg border border-green-100">مكتمل</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-[2.5rem] p-8">
                  <h3 className="font-bold text-xl mb-6">برامج التوعية الصحية</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <AwarenessCard title="أهمية النظافة الشخصية" date="2024/04/15" target="المستوى 1 و 2" />
                    <AwarenessCard title="مخاطر الشاشات الإلكترونية" date="2024/04/22" target="المستوى 5 و 6" />
                    <AwarenessCard title="التغذية السليمة" date="2024/05/02" target="جميع المستويات" />
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'parents' && (
              <motion.div key="parents" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">التواصل مع الأسر</h2>
                    <p className="text-gray-500 mt-1">إدارة المكالمات، اللقاءات، والمراسلات مع أولياء الأمور</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  {/* Phone Calls Column */}
                  <div className="glass-card rounded-[2.5rem] p-8 flex flex-col h-[600px]">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-xl flex items-center gap-2">
                        <Phone size={24} className="text-blue-500" />
                        المكالمات الهاتفية
                      </h3>
                      <button 
                        onClick={() => setShowPhoneCallModal(true)}
                        className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                      {phoneCalls.map(call => (
                        <div key={call.id}>
                          <PhoneCallRow call={call} />
                        </div>
                      ))}
                      {phoneCalls.length === 0 && (
                        <div className="p-8 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                          <Phone className="mx-auto text-gray-300 mb-2" size={32} />
                          <p className="text-xs text-gray-400">لا توجد مكالمات مسجلة</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Meetings Column */}
                  <div className="glass-card rounded-[2.5rem] p-8 flex flex-col h-[600px]">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-xl flex items-center gap-2">
                        <Users2 size={24} className="text-green-500" />
                        اللقاءات والمقابلات
                      </h3>
                      <button 
                        onClick={() => setShowMeetingModal(true)}
                        className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                      {meetings.map(meeting => (
                        <div key={meeting.id}>
                          <MeetingRow meeting={meeting} />
                        </div>
                      ))}
                      {meetings.length === 0 && (
                        <div className="p-8 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                          <Users2 className="mx-auto text-gray-300 mb-2" size={32} />
                          <p className="text-xs text-gray-400">لا توجد لقاءات مسجلة</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Messages Column */}
                  <div className="glass-card rounded-[2.5rem] p-8 flex flex-col h-[600px]">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-xl flex items-center gap-2">
                        <MessageSquare size={24} className="text-purple-500" />
                        المراسلات (WhatsApp/SMS)
                      </h3>
                      <button 
                        onClick={() => setShowMessageModal(true)}
                        className="p-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                      {messages.map(msg => (
                        <div key={msg.id}>
                          <MessageRow message={msg} />
                        </div>
                      ))}
                      {messages.length === 0 && (
                        <div className="p-8 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                          <MessageSquare className="mx-auto text-gray-300 mb-2" size={32} />
                          <p className="text-xs text-gray-400">لا توجد مراسلات مسجلة</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'education' && (
              <motion.div key="education" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">الأنشطة التربوية والموازية الاجتماعية</h2>
                    <p className="text-gray-500 mt-1">ورشات المهارات الحياتية ومؤشرات الاندماج</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl mb-8">ورشات المهارات الحياتية والاجتماعية</h3>
                    <div className="space-y-6">
                      <WorkshopItem title="ورشة حل النزاعات بطرق سلمية" participants={18} date="2024/03/28" type="اجتماعي" />
                      <WorkshopItem title="ورشة العمل الجماعي والتعاون" participants={22} date="2024/04/02" type="مهارات" />
                      <WorkshopItem title="ورشة التعبير عن المشاعر" participants={15} date="2024/04/08" type="نفسي" />
                    </div>
                  </div>
                  <div className="glass-card rounded-[2.5rem] p-8">
                    <h3 className="font-bold text-xl mb-8">مؤشرات الاندماج الاجتماعي</h3>
                    <div className="space-y-8">
                      <IndicatorItem label="التفاعل الجماعي" value={75} color="blue" desc="مدى انخراط التلاميذ في العمل المجموعاتي" />
                      <IndicatorItem label="المشاركة في الأنشطة" value={60} color="green" desc="نسبة الحضور والمساهمة الفعالة" />
                      <IndicatorItem label="مستوى التضامن المدرسي" value={90} color="orange" desc="مبادرات الدعم المتبادل بين التلاميذ" />
                    </div>
                    <div className="mt-10 p-6 bg-blue-50 rounded-3xl">
                      <div className="flex items-center gap-3 mb-3">
                        <TrendingUp className="text-blue-600" size={20} />
                        <span className="font-bold text-blue-900">تحليل التوجه</span>
                      </div>
                      <p className="text-xs text-blue-800 leading-relaxed">هناك تحسن ملحوظ بنسبة 15% في مؤشر التفاعل الجماعي مقارنة بالدورة الأولى، مما يدل على نجاح ورشات المهارات الحياتية.</p>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-[2.5rem] p-8">
                  <h3 className="font-bold text-xl mb-6">توثيق المشاركات والملفات</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <MediaPlaceholder label="صور ورشة الرسم" />
                    <MediaPlaceholder label="فيديو حملة التضامن" />
                    <MediaPlaceholder label="تقرير ورشة المهارات" />
                    <MediaPlaceholder label="لائحة المشاركين" />
                    <div className="aspect-square rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 transition-colors cursor-pointer">
                      <Plus size={24} />
                      <span className="text-[10px] font-bold mt-1">إضافة ملف</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Modals - Apple Style */}
        <AnimatePresence>
          {showPlanningModal && (
            <Modal title="تخطيط نشاط جديد" onClose={() => setShowPlanningModal(false)}>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">عنوان النشاط</label>
                    <input type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="مثلاً: ورشة المسرح" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">التاريخ</label>
                    <input type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">الفئة المستهدفة</label>
                  <input type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" placeholder="مثلاً: المستوى الخامس والسادس" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">الموارد المطلوبة</label>
                  <textarea className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24" placeholder="قاعة، أدوات رسم، مكبر صوت..."></textarea>
                </div>
                <button className="w-full py-4 bg-[#007AFF] text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20">حفظ النشاط</button>
              </div>
            </Modal>
          )}

          {showAttendanceModal && selectedActivity && (
            <Modal title={`تسجيل الحضور: ${selectedActivity.title}`} onClose={() => setShowAttendanceModal(false)}>
              <div className="space-y-6">
                <div className="max-h-80 overflow-y-auto space-y-2 pr-2">
                  {students.map(student => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-sm font-bold">{student.firstName} {student.lastName}</span>
                      <input type="checkbox" className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <button className="w-full py-4 bg-[#34C759] text-white rounded-2xl font-bold shadow-lg shadow-green-500/20">تأكيد الحضور والمشاركة</button>
                </div>
              </div>
            </Modal>
          )}

          {showReportModal && selectedStudent && (
            <Modal title={`تقرير تطور الحالة: ${selectedStudent.firstName}`} onClose={() => setShowReportModal(false)}>
              <div className="space-y-8">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={studentGrowth}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="value" stroke="#007AFF" strokeWidth={3} fill="#007AFF" fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-6 bg-blue-50 rounded-3xl">
                  <h5 className="font-bold text-blue-900 mb-2">الخلاصة التربوية</h5>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    يظهر التلميذ تحسناً مستمراً في الاندماج الاجتماعي. الجلسات الاستماعية الأخيرة أكدت تراجع حدة القلق لديه وزيادة ثقته بنفسه خلال الأنشطة الموازية.
                  </p>
                </div>
                <button className="w-full py-4 bg-white text-[#007AFF] border border-[#007AFF]/20 rounded-2xl font-bold flex items-center justify-center gap-2">
                  <Download size={20} />
                  تحميل التقرير المفصل PDF
                </button>
              </div>
            </Modal>
          )}

          {showCommunicationModal && (
            <Modal title="تسجيل تواصل مع الأسرة" onClose={() => setShowCommunicationModal(false)}>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">اسم ولي الأمر</label>
                  <input type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="الاسم الكامل" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">نوع التواصل</label>
                    <select className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option>هاتف</option>
                      <option>لقاء مباشر</option>
                      <option>مراسلة كتابية</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">التاريخ</label>
                    <input type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">موضوع التواصل والنتيجة</label>
                  <textarea className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none h-24" placeholder="اكتب ملخصاً لما تم الاتفاق عليه..."></textarea>
                </div>
                <button className="w-full py-4 bg-[#34C759] text-white rounded-2xl font-bold">حفظ السجل</button>
              </div>
            </Modal>
          )}

          {showPhoneCallModal && (
            <Modal title="تسجيل مكالمة هاتفية مع الأسرة" onClose={() => setShowPhoneCallModal(false)}>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newCall: PhoneCall = {
                  id: Math.random().toString(36).substr(2, 9),
                  studentId: formData.get('studentId') as string,
                  studentName: students.find(s => s.id === formData.get('studentId'))?.firstName + ' ' + students.find(s => s.id === formData.get('studentId'))?.lastName,
                  parentName: formData.get('parentName') as string,
                  date: formData.get('date') as string,
                  duration: formData.get('duration') as string,
                  notes: formData.get('notes') as string,
                };
                setPhoneCalls([newCall, ...phoneCalls]);
                setShowPhoneCallModal(false);
              }} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم ولي الأمر</label>
                    <input name="parentName" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="الاسم الكامل" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم التلميذ</label>
                    <select name="studentId" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option value="">اختر التلميذ</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">التاريخ</label>
                    <input name="date" required type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">مدة المكالمة</label>
                    <input name="duration" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="مثلاً: 5 دقائق" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">ملاحظات ونتائج المكالمة</label>
                  <textarea name="notes" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none h-24" placeholder="اكتب ملخصاً للمكالمة..."></textarea>
                </div>
                <button type="submit" className="w-full py-4 bg-[#007AFF] text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20">حفظ المكالمة</button>
              </form>
            </Modal>
          )}

          {showMeetingModal && (
            <Modal title="تسجيل لقاء/مقابلة مع الأسرة" onClose={() => setShowMeetingModal(false)}>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newMeeting: Meeting = {
                  id: Math.random().toString(36).substr(2, 9),
                  studentId: formData.get('studentId') as string,
                  studentName: students.find(s => s.id === formData.get('studentId'))?.firstName + ' ' + students.find(s => s.id === formData.get('studentId'))?.lastName || '',
                  parentName: formData.get('parentName') as string,
                  date: formData.get('date') as string,
                  location: formData.get('location') as string,
                  outcome: formData.get('outcome') as string,
                  notes: formData.get('notes') as string,
                };
                setMeetings([newMeeting, ...meetings]);
                setShowMeetingModal(false);
              }} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم ولي الأمر</label>
                    <input name="parentName" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="الاسم الكامل" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم التلميذ</label>
                    <select name="studentId" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option value="">اختر التلميذ</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">التاريخ</label>
                    <input name="date" required type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">مكان اللقاء</label>
                    <input name="location" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="مثلاً: مكتب الملحق الاجتماعي" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">النتيجة المتوصل إليها</label>
                  <input name="outcome" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="مثلاً: الاتفاق على خطة عمل" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">ملاحظات إضافية</label>
                  <textarea name="notes" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none h-24" placeholder="تفاصيل أخرى عن المقابلة..."></textarea>
                </div>
                <button type="submit" className="w-full py-4 bg-[#34C759] text-white rounded-2xl font-bold shadow-lg shadow-green-500/20">حفظ اللقاء</button>
              </form>
            </Modal>
          )}

          {showMessageModal && (
            <Modal title="تسجيل مراسلة مع الأسرة" onClose={() => setShowMessageModal(false)}>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newMessage: Message = {
                  id: Math.random().toString(36).substr(2, 9),
                  studentId: formData.get('studentId') as string,
                  studentName: students.find(s => s.id === formData.get('studentId'))?.firstName + ' ' + students.find(s => s.id === formData.get('studentId'))?.lastName || '',
                  parentName: formData.get('parentName') as string,
                  date: formData.get('date') as string,
                  channel: formData.get('channel') as string,
                  content: formData.get('content') as string,
                };
                setMessages([newMessage, ...messages]);
                setShowMessageModal(false);
              }} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم ولي الأمر</label>
                    <input name="parentName" required type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="الاسم الكامل" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">اسم التلميذ</label>
                    <select name="studentId" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option value="">اختر التلميذ</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">التاريخ</label>
                    <input name="date" required type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">وسيلة التواصل</label>
                    <select name="channel" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="SMS">SMS</option>
                      <option value="Email">البريد الإلكتروني</option>
                      <option value="Letter">رسالة ورقية</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">محتوى المراسلة</label>
                  <textarea name="content" required className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none h-32" placeholder="اكتب نص الرسالة أو ملخصاً لها..."></textarea>
                </div>
                <button type="submit" className="w-full py-4 bg-[#AF52DE] text-white rounded-2xl font-bold shadow-lg shadow-purple-500/20">حفظ المراسلة</button>
              </form>
            </Modal>
          )}

          {showReferralModal && (
            <Modal title="إنشاء إحالة خارجية" onClose={() => setShowReferralModal(false)}>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">الجهة المحال إليها</label>
                  <input type="text" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" placeholder="مثلاً: طبيب العيون، جمعية كذا..." />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500">سبب الإحالة</label>
                  <textarea className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none h-24" placeholder="وصف موجز للحالة وسبب الإحالة..."></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">درجة الاستعجال</label>
                    <select className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none">
                      <option>عادي</option>
                      <option>متوسط</option>
                      <option>مستعجل</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500">تاريخ الإحالة</label>
                    <input type="date" className="w-full p-3 bg-gray-100 rounded-xl focus:outline-none" />
                  </div>
                </div>
                <button className="w-full py-4 bg-[#FF9500] text-white rounded-2xl font-bold">تأكيد الإحالة</button>
              </div>
            </Modal>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Sub-components ---

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm transition-all duration-300 ${active ? 'sidebar-item-active shadow-sm' : 'text-gray-500 hover:bg-gray-100/50 hover:text-[#1D1D1F]'}`}
    >
      <span className={`${active ? 'text-[#007AFF]' : 'text-gray-400'}`}>{icon}</span>
      <span className="font-medium">{label}</span>
      {active && <div className="mr-auto w-1.5 h-1.5 rounded-full bg-[#007AFF]"></div>}
    </button>
  );
}

function StatCard({ label, value, icon, trend, color }: { label: string, value: string, icon: React.ReactNode, trend: string, color: 'info' | 'success' | 'warning' | 'danger' }) {
  const isPositive = trend.startsWith('+');
  const statusClass = `status-${color}`;
  
  return (
    <div className="glass-card p-8 rounded-[2.5rem]">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ${statusClass} shadow-sm`}>{icon}</div>
        {trend !== "0" && (
          <span className={`text-xs font-bold px-3 py-1.5 rounded-xl ${isPositive ? 'bg-[#EBF9EE] text-[#34C759]' : 'bg-[#FFEBEA] text-[#FF3B30]'}`}>
            {trend}%
          </span>
        )}
      </div>
      <p className="text-gray-500 text-sm font-medium mb-1">{label}</p>
      <h4 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">{value}</h4>
    </div>
  );
}

const StudentListItem: React.FC<{ name: string, grade: string, active: boolean, onClick: () => void }> = ({ name, grade, active, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`w-full p-4 text-right rounded-2xl transition-all duration-300 ${active ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/20' : 'hover:bg-gray-100/50'}`}
    >
      <p className={`font-bold text-sm ${active ? 'text-white' : 'text-[#1D1D1F]'}`}>{name}</p>
      <p className={`text-[10px] mt-0.5 font-medium ${active ? 'text-white/70' : 'text-gray-500'}`}>{grade}</p>
    </button>
  );
}

function NotificationItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
      <div className="p-2 bg-white rounded-xl shadow-sm">{icon}</div>
      <div>
        <p className="text-sm font-bold text-[#1D1D1F]">{title}</p>
        <p className="text-[10px] text-gray-400 font-medium">{desc}</p>
      </div>
    </div>
  );
}

function PsychStateIcon({ state, current }: { state: 'stable' | 'anxious' | 'depressed', current?: string }) {
  const isActive = current === state;
  const icons = {
    stable: <Smile size={24} className={isActive ? 'text-green-500' : 'text-gray-300'} />,
    anxious: <Meh size={24} className={isActive ? 'text-orange-500' : 'text-gray-300'} />,
    depressed: <Frown size={24} className={isActive ? 'text-red-500' : 'text-gray-300'} />
  };
  const labels = { stable: 'مستقر', anxious: 'قلق', depressed: 'مكتئب' };

  return (
    <div className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${isActive ? 'bg-white border-gray-200 shadow-sm' : 'border-transparent opacity-50'}`}>
      {icons[state]}
      <span className="text-[10px] font-bold">{labels[state]}</span>
    </div>
  );
}

const ActivityCard: React.FC<{ activity: Activity, onAttendance?: () => void }> = ({ activity, onAttendance }) => {
  return (
    <div className="glass-card p-6 rounded-[2rem] space-y-4">
      <div className="flex justify-between items-start">
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${activity.status === 'planned' ? 'status-warning' : 'status-success'}`}>
          {activity.status === 'planned' ? 'مخطط' : 'مكتمل'}
        </span>
        <span className="text-[10px] text-gray-400 font-bold">{activity.date}</span>
      </div>
      <h4 className="font-bold text-[#1D1D1F]">{activity.title}</h4>
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Users2 size={14} />
          <span>الفئة: {activity.targetGroup}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Settings size={14} />
          <span>الموارد: {activity.resources}</span>
        </div>
      </div>
      <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`w-2 h-2 rounded-full ${i <= activity.impactScore ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
          ))}
          <span className="text-[10px] text-gray-400 mr-2">الأثر</span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onAttendance}
            className="text-[#007AFF] text-xs font-bold hover:underline"
          >
            الحضور
          </button>
          <button className="text-gray-400 text-xs font-bold hover:text-gray-600">التفاصيل</button>
        </div>
      </div>
    </div>
  );
}

function WorkshopItem({ title, participants, date, type }: { title: string, participants: number, date: string, type: string }) {
  return (
    <div className="flex items-center justify-between p-5 bg-gray-50 rounded-3xl">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-blue-500 shadow-sm">
          <Users2 size={24} />
        </div>
        <div>
          <p className="text-sm font-bold text-[#1D1D1F]">{title}</p>
          <div className="flex items-center gap-2">
            <p className="text-[10px] text-gray-400 font-medium">{date}</p>
            <span className="text-[8px] px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full font-bold">{type}</span>
          </div>
        </div>
      </div>
      <div className="text-left">
        <p className="text-xs font-bold text-[#1D1D1F]">{participants}</p>
        <p className="text-[10px] text-gray-400">مشارك</p>
      </div>
    </div>
  );
}

function IndicatorItem({ label, value, color, desc }: { label: string, value: number, color: 'blue' | 'green' | 'orange', desc?: string }) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500'
  };
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-sm font-bold text-gray-600">{label}</span>
          {desc && <p className="text-[9px] text-gray-400 font-medium">{desc}</p>}
        </div>
        <span className="text-sm font-bold text-[#1D1D1F]">{value}%</span>
      </div>
      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${colors[color]}`}
        />
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl bg-white/90 backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/40 overflow-hidden"
      >
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-[#1D1D1F]">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Plus className="rotate-45 text-gray-400" size={24} />
          </button>
        </div>
        <div className="p-10">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function MediaPlaceholder({ label }: { label: string }) {
  return (
    <div className="aspect-square rounded-3xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center text-gray-400 p-2 text-center">
      <ImageIcon size={20} className="mb-1 opacity-50" />
      <span className="text-[9px] font-bold leading-tight">{label}</span>
    </div>
  );
}

function ArchiveItem({ title, date }: { title: string, date: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
      <div>
        <p className="text-sm font-bold text-[#1D1D1F]">{title}</p>
        <p className="text-[10px] text-gray-400 font-medium">{date}</p>
      </div>
      <button className="p-2 text-gray-400 hover:text-[#007AFF]"><Download size={16} /></button>
    </div>
  );
}

function CommunicationRow({ name, student, date, type, result }: { name: string, student: string, date: string, type: string, result: string }) {
  return (
    <div className="p-4 bg-gray-50 rounded-2xl space-y-2">
      <div className="flex justify-between items-center">
        <p className="text-sm font-bold text-[#1D1D1F]">{name}</p>
        <span className="text-[10px] px-2 py-0.5 bg-white text-gray-500 rounded-full border border-gray-100">{type}</span>
      </div>
      <p className="text-[10px] text-gray-500">التلميذ: {student} — {date}</p>
      <p className="text-xs text-gray-400 italic">النتيجة: {result}</p>
    </div>
  );
}

function ReferralItem({ to, student, date, status }: { to: string, student: string, date: string, status: 'pending' | 'completed' }) {
  return (
    <div className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
      <div>
        <p className="text-sm font-bold text-[#1D1D1F]">{to}</p>
        <p className="text-[10px] text-gray-400">التلميذ: {student} — {date}</p>
      </div>
      <div className={`w-3 h-3 rounded-full ${status === 'completed' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
    </div>
  );
}

function PhoneCallRow({ call }: { call: PhoneCall }) {
  return (
    <div className="p-4 bg-gray-50 rounded-2xl space-y-2 border border-gray-100">
      <div className="flex justify-between items-center">
        <p className="text-sm font-bold text-[#1D1D1F]">{call.parentName}</p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-100 flex items-center gap-1">
            <Phone size={10} />
            {call.duration}
          </span>
          <span className="text-[10px] text-gray-400 font-medium">{call.date}</span>
        </div>
      </div>
      <p className="text-[10px] text-gray-500 font-bold">التلميذ: {call.studentName}</p>
      <div className="p-2 bg-white/50 rounded-xl border border-gray-50">
        <p className="text-xs text-gray-400 italic leading-relaxed">{call.notes}</p>
      </div>
    </div>
  );
}

function MeetingRow({ meeting }: { meeting: Meeting }) {
  return (
    <div className="p-4 bg-gray-50 rounded-2xl space-y-2 border border-gray-100">
      <div className="flex justify-between items-center">
        <p className="text-sm font-bold text-[#1D1D1F]">{meeting.parentName}</p>
        <span className="text-[10px] text-gray-400 font-medium">{meeting.date}</span>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold">
        <span>التلميذ: {meeting.studentName}</span>
        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
        <span>المكان: {meeting.location}</span>
      </div>
      <div className="p-2 bg-white/50 rounded-xl border border-gray-50">
        <p className="text-xs text-gray-400 italic leading-relaxed">النتيجة: {meeting.outcome}</p>
      </div>
    </div>
  );
}

function MessageRow({ message }: { message: Message }) {
  return (
    <div className="p-4 bg-gray-50 rounded-2xl space-y-2 border border-gray-100">
      <div className="flex justify-between items-center">
        <p className="text-sm font-bold text-[#1D1D1F]">{message.parentName}</p>
        <div className="flex items-center gap-2">
          <span className="text-[8px] px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full border border-purple-100 font-bold uppercase">{message.channel}</span>
          <span className="text-[10px] text-gray-400 font-medium">{message.date}</span>
        </div>
      </div>
      <p className="text-[10px] text-gray-500 font-bold">التلميذ: {message.studentName}</p>
      <div className="p-2 bg-white/50 rounded-xl border border-gray-50">
        <p className="text-xs text-gray-400 italic leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}

function AwarenessCard({ title, date, target }: { title: string, date: string, target: string }) {
  return (
    <div className="p-6 bg-blue-50 rounded-[2rem] space-y-3">
      <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-blue-500 shadow-sm">
        <Bell size={20} />
      </div>
      <h4 className="font-bold text-blue-900 text-sm">{title}</h4>
      <div className="flex justify-between items-center text-[10px] text-blue-600 font-bold">
        <span>{date}</span>
        <span>{target}</span>
      </div>
    </div>
  );
}
