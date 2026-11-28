
import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import {
  Users,
  UserRound,
  UserPlus,
  Mail,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  X,
  Heart,
  CheckCircle2,
} from "lucide-react";

import {
  getFamilyMembers,
  createFamilyMember,
} from "../services/familyService";

import type { FamilyMember } from "../types/family";

const RECIPIENT_ID = 1;

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
      return detail
        .map((item: { msg?: string }) => item.msg || "Validation error")
        .join(", ");
    }

    return error.message || "Unable to complete the request.";
  }

  return "Something went wrong. Please try again.";
}

function FamilyMemberCard({ member }: { member: FamilyMember }) {
  const initials = member.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <article className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-500 text-lg font-bold text-white shadow-md shadow-emerald-500/20">
          {initials || <UserRound size={24} />}
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2 size={13} />
          Family member
        </span>
      </div>

      <div className="mt-5">
        <h3 className="text-lg font-semibold text-gray-900">
          {member.name}
        </h3>

        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <Mail size={15} className="shrink-0 text-emerald-600" />
          <span className="break-all">{member.email}</span>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
          <CalendarDays size={14} />
          Joined {formatDate(member.created_at)}
        </div>
      </div>
    </article>
  );
}

interface AddFamilyMemberModalProps {
  onClose: () => void;
  onCreated: () => void;
}

function AddFamilyMemberModal({
  onClose,
  onCreated,
}: AddFamilyMemberModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    setError(null);

    try {
      setSaving(true);

      await createFamilyMember({
        care_recipient_id: RECIPIENT_ID,
        name: name.trim(),
        email: email.trim().toLowerCase(),
      });

      onCreated();
    } catch (err) {
      console.error("Failed to create family member:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="family-modal-title"
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2
              id="family-modal-title"
              className="text-xl font-bold text-gray-900"
            >
              Add family member
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Invite someone to your care team.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label
              htmlFor="member-name"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Full name
            </label>

            <input
              id="member-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter family member name"
              minLength={2}
              maxLength={100}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label
              htmlFor="member-email"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Email address
            </label>

            <input
              id="member-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || name.trim().length < 2 || !email.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Add member
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FamilyPage() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchMembers = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getFamilyMembers(RECIPIENT_ID);

        if (isMounted) {
          setMembers(data);
        }
      } catch (err) {
        console.error("Failed to fetch family members:", err);

        if (isMounted) {
          setError("Unable to load family members. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMembers();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const handleRetry = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleMemberCreated = () => {
    setShowAddModal(false);
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-500 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Heart size={14} />
              Family Care Team
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Family Members
            </h1>

            <p className="mt-2 max-w-lg text-sm text-emerald-50 sm:text-base">
              Bring your family together and make caregiving a shared
              responsibility.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-md transition hover:scale-[1.02] hover:shadow-xl"
          >
            <UserPlus size={18} />
            Add Member
          </button>
        </div>
      </header>

      {/* Summary */}
      <section className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Users size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">Your care team</h2>
            <p className="text-xs text-gray-500">
              Family members supporting your care journey
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
          {members.length} {members.length === 1 ? "Member" : "Members"}
        </span>
      </section>

      {/* Loading State */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
      ) : error ? (
        /* Error State */
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={34} />
          <h2 className="font-semibold text-gray-900">
            Unable to load family members
          </h2>
          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : members.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Users size={30} />
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            Your care team is waiting
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Add your first family member and start sharing caregiving
            responsibilities.
          </p>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-700"
          >
            <UserPlus size={17} />
            Add your first member
          </button>
        </div>
      ) : (
        /* Family Members Grid */
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">
              All family members
            </h2>

            <span className="text-xs text-gray-400">
              {members.length} registered
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {members.map((member) => (
              <FamilyMemberCard key={member.id} member={member} />
            ))}
          </div>
        </section>
      )}

      {/* Add Family Member Modal */}
      {showAddModal && (
        <AddFamilyMemberModal
          onClose={() => setShowAddModal(false)}
          onCreated={handleMemberCreated}
        />
      )}
    </div>
  );
}
