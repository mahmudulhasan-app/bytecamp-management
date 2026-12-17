'use client';
import Image from "next/image";
import { useState } from 'react';
import { supabase, type TeamMember } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Loader2,
  LogIn,
  Search,
  UserPlus,
  Users,
  Mail,
  GraduationCap,
  Building2,
  IdCard,
  ShieldCheck,
  Trash2,
  MapPin,
  Cake,
  Camera,
  X,
  Printer,
} from 'lucide-react';

const ADMIN_EMAIL = 'admin@bytecamp.com';
const ADMIN_PASSWORD = '123456';

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // lookup state
  const [searchId, setSearchId] = useState('');
  const [foundMember, setFoundMember] = useState<TeamMember | null>(null);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  // add member state
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    role: '',
    institution: '',
    current_class: '',
    address: '',
    date_of_birth: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // roster state
  const [roster, setRoster] = useState<TeamMember[]>([]);
  const [rosterLoading, setRosterLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      if (email.trim().toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        setLoginError('Invalid email or password. Please try again.');
        return;
      }
      setLoggedIn(true);
      loadRoster();
    } finally {
      setLoggingIn(false);
    }
  };

  const loadRoster = async () => {
    setRosterLoading(true);
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setRoster(data as TeamMember[]);
    setRosterLoading(false);
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setFoundMember(null);
    const code = searchId.trim().toUpperCase();
    if (!code) {
      setSearchError('Please enter a member ID.');
      return;
    }
    setSearching(true);
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('member_code', code)
      .maybeSingle();
    setSearching(false);
    if (error) {
      setSearchError('Something went wrong. Please try again.');
      return;
    }
    if (!data) {
      setSearchError(`No member found with ID "${code}".`);
      return;
    }
    setFoundMember(data as TeamMember);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const { name, email: mEmail, role, institution, current_class, address, date_of_birth } = newMember;
    if (!name.trim() || !mEmail.trim() || !role || !institution.trim() || !current_class.trim()) {
      setAddError('Please fill in every required field.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(mEmail.trim())) {
      setAddError('Please enter a valid email address.');
      return;
    }
    setAdding(true);
    let photoUrl: string | null = null;
    if (photoFile) {
      const ext = photoFile.name.split('.').pop() || 'jpg';
      const photoPath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('member-photos')
        .upload(photoPath, photoFile, { contentType: photoFile.type });
      if (uploadError) {
        setAdding(false);
        setAddError('Could not upload the photo. Please try again.');
        return;
      }
      photoUrl = supabase.storage.from('member-photos').getPublicUrl(photoPath).data.publicUrl;
    }
    const { data, error } = await supabase
      .from('team_members')
      .insert({
        name: name.trim(),
        email: mEmail.trim().toLowerCase(),
        role,
        institution: institution.trim(),
        current_class: current_class.trim(),
        address: address.trim() || null,
        date_of_birth: date_of_birth || null,
        photo_url: photoUrl,
      })
      .select('member_code')
      .single();
    setAdding(false);
    if (error || !data) {
      setAddError('Could not create the member. Please try again.');
      return;
    }
    setCreatedCode(data.member_code);
    setNewMember({ name: '', email: '', role: '', institution: '', current_class: '', address: '', date_of_birth: '' });
    setPhotoFile(null);
    setPhotoPreview(null);
    loadRoster();
  };

  const handleDelete = async (member: TeamMember) => {
    await supabase.from('team_members').delete().eq('id', member.id);
    setRoster((prev) => prev.filter((m) => m.id !== member.id));
    if (foundMember?.id === member.id) setFoundMember(null);
    if (searchId.toUpperCase() === member.member_code) setSearchId('');
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setEmail('');
    setPassword('');
    setSearchId('');
    setFoundMember(null);
    setRoster([]);
    setCreatedCode(null);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-emerald-50 p-4">
        <Card className="w-full max-w-md shadow-xl border-slate-200">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-md">
               <img
    src="/logo.png"
    alt="Logo"
    className="w-full h-full object-cover"
  />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">ByteCamp</CardTitle>
            <CardDescription>Sign in with your admin credentials to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@bytecamp.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              {loginError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {loginError}
                </p>
              )}
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loggingIn}>
                {loggingIn ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
                {loggingIn ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = (name: string) =>
    name
      .split(' ')
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 overflow-hidden">
  <img
    src="/logo.png"
    alt="Logo"
    className="w-full h-full object-cover"
  />
</div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
                ByteCamp Management
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">Team member directory</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="shrink-0 border-slate-300 hover:bg-slate-100 text-slate-700"
          >
            <LogIn className="w-4 h-4 mr-2 rotate-180" />
            Log out
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <Tabs defaultValue="lookup" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="lookup">
              <Search className="w-4 h-4 mr-2" />
              Find Member
            </TabsTrigger>
            <TabsTrigger value="roster">
              <Users className="w-4 h-4 mr-2" />
              All Members
            </TabsTrigger>
          </TabsList>

          {/* Find member by ID */}
          <TabsContent value="lookup" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Look up a team member</CardTitle>
                <CardDescription>
                  Enter a ByteCamp member ID (for example <span className="font-mono">BC-0001</span>) to see their
                  details.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="BC-0001"
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                      className="pl-9 font-mono uppercase"
                    />
                  </div>
                  <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={searching}>
                    {searching ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                    Search
                  </Button>
                </form>
                {searchError && (
                  <p className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                    {searchError}
                  </p>
                )}
              </CardContent>
            </Card>

            {foundMember && (
              <Card id="member-print-card" className="border-emerald-200 shadow-md print-card">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-14 h-14 border-2 border-emerald-200">
                      {foundMember.photo_url ? (
                        <AvatarImage src={foundMember.photo_url} alt={foundMember.name} />
                      ) : null}
                      <AvatarFallback className="bg-emerald-600 text-white font-semibold">
                        {initials(foundMember.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <CardTitle className="text-xl truncate">{foundMember.name}</CardTitle>
                      <CardDescription className="font-mono">{foundMember.member_code}</CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      className="ml-auto shrink-0 border-slate-300 text-slate-700 hover:bg-slate-100 print:hidden"
                    >
                      <Printer className="w-4 h-4 mr-2" />
                      Print
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Separator />
                  <dl className="divide-y divide-slate-100 text-sm">
                    {[
                      { label: 'Member ID', value: foundMember.member_code, mono: true },
                      { label: 'Name', value: foundMember.name },
                      { label: 'Gmail address', value: foundMember.email, icon: Mail },
                      { label: 'Role', value: foundMember.role, icon: IdCard },
                      { label: 'Institution name', value: foundMember.institution, icon: Building2 },
                      { label: 'Current class', value: foundMember.current_class, icon: GraduationCap },
                      { label: 'Date of birth', value: foundMember.date_of_birth, icon: Cake },
                      { label: 'Address', value: foundMember.address, icon: MapPin },
                    ]
                      .filter((row) => row.value)
                      .map((row) => {
                        const Icon = row.icon;
                        return (
                          <div key={row.label} className="flex items-start gap-3 py-3">
                            {Icon ? (
                              <Icon className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                            ) : (
                              <span className="w-4 shrink-0" />
                            )}
                            <dt className="w-40 shrink-0 text-slate-500">{row.label}</dt>
                            <dd
                              className={`text-slate-900 font-medium break-all ${row.mono ? 'font-mono tracking-wide' : ''}`}
                            >
                              {row.value}
                            </dd>
                          </div>
                        );
                      })}
                  </dl>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* All members roster */}
          <TabsContent value="roster">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle className="text-lg">All members ({roster.length})</CardTitle>
                    <CardDescription>Everyone registered in ByteCamp.</CardDescription>
                  </div>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-emerald-600 hover:bg-emerald-700">
                        <UserPlus className="w-4 h-4 mr-2" />
                        New Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      {createdCode ? (
                        <div className="py-6 text-center space-y-4">
                          <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center">
                            <IdCard className="w-7 h-7 text-emerald-700" />
                          </div>
                          <DialogTitle className="text-xl">Member created!</DialogTitle>
                          <DialogDescription>
                            The new member ID is
                            <span className="block mt-2 font-mono text-2xl font-bold tracking-wider text-emerald-700">
                              {createdCode}
                            </span>
                          </DialogDescription>
                          <Button
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => {
                              setCreatedCode(null);
                              setDialogOpen(false);
                            }}
                          >
                            Done
                          </Button>
                        </div>
                      ) : (
                        <>
                          <DialogHeader>
                            <DialogTitle>Add a new member</DialogTitle>
                            <DialogDescription>
                              Fill in the details below. A new ID will be generated automatically.
                            </DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleAddMember} className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="nm-name">Name</Label>
                              <Input
                                id="nm-name"
                                placeholder="Jane Doe"
                                value={newMember.name}
                                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-email">Gmail address</Label>
                              <Input
                                id="nm-email"
                                type="email"
                                placeholder="jane@gmail.com"
                                value={newMember.email}
                                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-role">Role</Label>
                              <select
                                id="nm-role"
                                value={newMember.role}
                                onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                              >
                                <option value="">Select a role…</option>
                                <option value="Member">Member</option>
                                <option value="Mentor">Mentor</option>
                                <option value="Coordinator">Coordinator</option>
                                <option value="Volunteer">Volunteer</option>
                                <option value="Executive, Student relationship & Growth">Executive, Student relationship & Growth</option>
                                <option value="Executive, Social media">Executive, Social media</option>
                                <option value="Graphics designer">Graphics designer</option>
                                <option value="Video Editor">Video Editor</option>
                                <option value="Instructor (Edu)">Instructor (Edu)</option>
                                <option value="Instructor (Skill)">Instructor (Skill)</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-institution">Institution name</Label>
                              <Input
                                id="nm-institution"
                                placeholder="Springfield High School"
                                value={newMember.institution}
                                onChange={(e) => setNewMember({ ...newMember, institution: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-class">Current class</Label>
                              <Input
                                id="nm-class"
                                placeholder="Grade 10"
                                value={newMember.current_class}
                                onChange={(e) => setNewMember({ ...newMember, current_class: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-dob">Date of birth</Label>
                              <Input
                                id="nm-dob"
                                type="date"
                                value={newMember.date_of_birth}
                                onChange={(e) => setNewMember({ ...newMember, date_of_birth: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-address">Address</Label>
                              <Textarea
                                id="nm-address"
                                placeholder="House, street, city"
                                value={newMember.address}
                                onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="nm-photo">Photo</Label>
                              {photoPreview ? (
                                <div className="flex items-center gap-3 rounded-md border border-slate-200 p-2">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={photoPreview}
                                    alt="Member preview"
                                    className="w-14 h-14 rounded-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPhotoFile(null);
                                      setPhotoPreview(null);
                                    }}
                                    className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                                    aria-label="Remove photo"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <label
                                  htmlFor="nm-photo"
                                  className="flex items-center justify-center gap-2 h-10 px-3 rounded-md border border-dashed border-slate-300 text-sm text-slate-500 hover:border-emerald-400 hover:text-emerald-600 cursor-pointer transition-colors"
                                >
                                  <Camera className="w-4 h-4" />
                                  Choose a photo
                                </label>
                              )}
                              <input
                                id="nm-photo"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] || null;
                                  setPhotoFile(file);
                                  setPhotoPreview(file ? URL.createObjectURL(file) : null);
                                }}
                              />
                            </div>
                            {addError && (
                              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                                {addError}
                              </p>
                            )}
                            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={adding}>
                              {adding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
                              {adding ? 'Creating…' : 'Create member'}
                            </Button>
                          </form>
                        </>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {rosterLoading ? (
                  <div className="flex items-center justify-center py-12 text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin mr-2" />
                    Loading members…
                  </div>
                ) : roster.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Users className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                    No members yet. Add the first one with the New Member button.
                  </div>
                ) : (
                  <ScrollArea className="h-[420px] pr-3">
                    <div className="space-y-3">
                      {roster.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 hover:border-emerald-300 hover:shadow-sm transition-all"
                        >
                          <Avatar className="w-10 h-10">
                            {m.photo_url ? <AvatarImage src={m.photo_url} alt={m.name} /> : null}
                            <AvatarFallback className="bg-slate-100 text-slate-700 text-sm font-medium">
                              {initials(m.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-slate-900 truncate">{m.name}</p>
                            <p className="text-xs text-slate-500 truncate">
                              <span className="font-mono">{m.member_code}</span> · {m.role} · {m.institution}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDelete(m)}
                            aria-label={`Delete ${m.name}`}
                            className="shrink-0 p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
