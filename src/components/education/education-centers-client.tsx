"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { PlaceCard } from "@/components/places/place-card";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { formatCurrencyUzs } from "@/lib/utils";
import type { PlaceWithDistance } from "@/lib/store/platform-store";
import type { CourseItem } from "@/types/domain";

export function EducationCentersClient({
  places,
  courses,
}: {
  places: PlaceWithDistance[];
  courses: CourseItem[];
}) {
  const { pushToast } = useApp();
  const [directionFilter, setDirectionFilter] = useState("all");
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [preferredTime, setPreferredTime] = useState("18:00");
  const [leadType, setLeadType] = useState<"trial_lesson" | "mock_exam" | "course_inquiry">(
    "trial_lesson"
  );
  const [isMinor, setIsMinor] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const directions = Array.from(new Set(courses.map((c) => c.direction)));
  const filteredCourses = useMemo(
    () =>
      directionFilter === "all"
        ? courses
        : courses.filter((c) => c.direction === directionFilter),
    [courses, directionFilter]
  );

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        placeId: selectedCourse.placeId,
        courseId: selectedCourse.id,
        applicantName: name,
        contactValue: contact,
        preferredTime,
        leadType,
        consentGranted: consent,
        isMinor,
        guardianConsentGranted: guardianConsent,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: "Ariza yuborilmadi", description: data.error, variant: "error" });
      return;
    }
    setSubmitted(true);
    pushToast({ title: "Sinov darsi / kurs arizasi yuborildi", variant: "success" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8">
      <div>
        <Badge>O‘quv markazlari B2B moduli</Badge>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          O‘quv markazlari, Sinov darslari va Mock Exam
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          IELTS, SAT, CEFR, Koreys tili va IT yo‘nalishlarida kurslarni solishtiring hamda sinov
          darsiga yoziling
        </p>
      </div>

      {/* Course Filter & Cards + Lead Form */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDirectionFilter("all")}
              className={
                directionFilter === "all"
                  ? "min-h-10 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground cursor-pointer"
                  : "min-h-10 rounded-full border border-border bg-card px-4 text-xs font-medium cursor-pointer"
              }
            >
              Barcha yo‘nalishlar
            </button>
            {directions.map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirectionFilter(dir)}
                className={
                  directionFilter === dir
                    ? "min-h-10 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground cursor-pointer"
                    : "min-h-10 rounded-full border border-border bg-card px-4 text-xs font-medium cursor-pointer"
                }
              >
                {dir}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filteredCourses.map((course) => (
              <Card key={course.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{course.direction}</Badge>
                    <span className="text-xs text-muted-foreground">{course.format}</span>
                  </div>
                  <h2 className="mt-2.5 text-base font-bold text-foreground">{course.title}</h2>
                  <p className="mt-1 text-xs font-medium text-primary">{course.placeName}</p>
                  <p className="text-xs text-muted-foreground">
                    {course.durationText} • {course.branchName}
                  </p>
                  <p className="mt-2.5 text-sm font-bold text-foreground">
                    {course.priceVerified && course.priceUzs
                      ? `${formatCurrencyUzs(course.priceUzs)} / oy`
                      : "Narx tasdiqlanmoqda"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {course.hasTrialLesson && <Badge variant="success">Sinov darsi</Badge>}
                    {course.hasMockExam && (
                      <Badge variant="accent">Mock Exam ({course.nextMockExamDate})</Badge>
                    )}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-4 w-full"
                  onClick={() => setSelectedCourseId(course.id)}
                >
                  Ushbu kursga yozilish
                </Button>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-5 sm:p-6 h-fit">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" /> Sinov darsi / Mock Exam arizasi
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Ma’lumotlar faqat roziligingiz asosida tanlangan markazga uzatiladi.
          </p>

          {submitted ? (
            <div className="mt-4 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground space-y-2">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Ariza muvaffaqiyatli yuborildi!
              </p>
              <p className="text-xs">
                Hamkor panelidagi &ldquo;Leads&rdquo; bo‘limida ushbu ariza real vaqtda ko‘rinadi.
              </p>
              <Link href="/partner/leads" className="text-xs font-semibold text-primary underline">
                Hamkor panelida ko‘rish →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <Select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} — {c.placeName}
                  </option>
                ))}
              </Select>
              <Select
                value={leadType}
                onChange={(e) =>
                  setLeadType(e.target.value as "trial_lesson" | "mock_exam" | "course_inquiry")
                }
              >
                <option value="trial_lesson">Sinov darsiga yozilish</option>
                <option value="mock_exam">Mock Exam ga ro‘yxat</option>
                <option value="course_inquiry">Kurs bo‘yicha maslahat</option>
              </Select>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ismingiz"
                required
              />
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Telefon yoki @telegram"
                required
              />
              <Input
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder="Qulay vaqt (masalan 18:00)"
                required
              />
              <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={isMinor}
                  onChange={(e) => setIsMinor(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span>Arizachi 18 yoshga to‘lmagan</span>
              </label>
              {isMinor && (
                <label className="flex items-start gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guardianConsent}
                    onChange={(e) => setGuardianConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4"
                    required
                  />
                  <span>Ota-ona yoki vasiy roziligi tasdiqlandi</span>
                </label>
              )}
              <label className="flex items-start gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                  required
                />
                <span>Shaxsiy ma’lumotlarni o‘quv markaziga uzatishga roziman</span>
              </label>
              <Button type="submit" className="w-full">
                Ariza yuborish
              </Button>
            </form>
          )}
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-bold text-foreground mb-4">
          Barcha o‘quv markazlari ({places.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
