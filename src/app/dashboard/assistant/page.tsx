"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Bot,
  CheckCircle2,
  Clock3,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  AgentPayload,
  AgentService,
  AgentSlots,
  ManagerChatResponse,
  ManagerMissionTimeline,
} from "@/shared/services/agent.service";
import { useToast } from "@/shared/toast";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface SlotDraft {
  keyword: string;
  level: string;
  location: string;
  salaryRange: string;
  title: string;
  description: string;
  roundCount: string;
  jobId: string;
  applicationId: string;
  proposedDate: string;
  proposedTime: string;
}

const emptySlots: SlotDraft = {
  keyword: "",
  level: "",
  location: "",
  salaryRange: "",
  title: "",
  description: "",
  roundCount: "",
  jobId: "",
  applicationId: "",
  proposedDate: "",
  proposedTime: "",
};

const quickPrompts = [
  {
    label: "Tạo JD",
    message: "Tạo JD cho vị trí này",
    slots: { keyword: "Java Intern", level: "Intern", location: "Đà Nẵng" },
  },
  {
    label: "Tạo job",
    message: "Tạo tin tuyển dụng từ thông tin này",
    slots: { title: "Java Intern", roundCount: "2" },
  },
  {
    label: "Social draft",
    message: "Tạo draft bài social cho job này",
    slots: { jobId: "" },
  },
  {
    label: "Lên lịch PV",
    message: "Lên lịch phỏng vấn ứng viên",
    slots: { applicationId: "", proposedDate: "", proposedTime: "" },
  },
];

export default function DashboardAssistantPage() {
  const { toast } = useToast();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [slotDraft, setSlotDraft] = useState<SlotDraft>(emptySlots);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "hello",
      role: "assistant",
      content: "Mình sẵn sàng hỗ trợ tạo JD, tạo job, viết social draft hoặc lên lịch phỏng vấn.",
    },
  ]);
  const [lastResponse, setLastResponse] = useState<ManagerChatResponse | null>(null);
  const [missions, setMissions] = useState<ManagerMissionTimeline[]>([]);
  const [timeline, setTimeline] = useState<ManagerMissionTimeline | null>(null);
  const [loading, setLoading] = useState(false);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const compactSlots = useMemo(() => buildSlots(slotDraft), [slotDraft]);

  const updateSlot = (key: keyof SlotDraft, value: string) => {
    setSlotDraft((prev) => ({ ...prev, [key]: value }));
  };

  const applyQuickPrompt = (prompt: (typeof quickPrompts)[number]) => {
    setMessage(prompt.message);
    setSlotDraft((prev) => ({ ...prev, ...prompt.slots }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanMessage = message.trim();
    if (!cleanMessage) {
      toast("warning", "Nhập nội dung cần assistant xử lý");
      return;
    }

    setLoading(true);
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: cleanMessage,
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await AgentService.chat({
        conversationId,
        missionId: selectedMissionId,
        message: cleanMessage,
        slots: compactSlots,
      });
      setLastResponse(response);
      setConversationId(response.conversationId);
      setSelectedMissionId(response.missionId);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: response.reply,
        },
      ]);
      setMessage("");
      await refreshMissions(response.conversationId, response.missionId);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          content: `Không xử lý được yêu cầu: ${errorMessage}`,
        },
      ]);
      toast("error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const refreshMissions = async (nextConversationId = conversationId, nextMissionId = selectedMissionId) => {
    if (!nextConversationId) return;
    setTimelineLoading(true);
    try {
      const nextMissions = await AgentService.listMissions(nextConversationId);
      setMissions(nextMissions);
      const missionId = nextMissionId || nextMissions[0]?.missionId || null;
      if (missionId) {
        setSelectedMissionId(missionId);
        const nextTimeline = await AgentService.getMissionTimeline(missionId);
        setTimeline(nextTimeline);
      }
    } catch (error) {
      toast("error", getErrorMessage(error));
    } finally {
      setTimelineLoading(false);
    }
  };

  const selectMission = async (missionId: string) => {
    setSelectedMissionId(missionId);
    setTimelineLoading(true);
    try {
      setTimeline(await AgentService.getMissionTimeline(missionId));
    } catch (error) {
      toast("error", getErrorMessage(error));
    } finally {
      setTimelineLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Recruitment Assistant</h1>
          <p className="mt-2 text-slate-600">Chat với agent tuyển dụng và theo dõi mission timeline theo thời gian thực khi bạn thao tác.</p>
        </div>
        <button
          type="button"
          onClick={() => refreshMissions()}
          disabled={!conversationId || timelineLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={timelineLoading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          Làm mới timeline
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="min-h-[680px] rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5">
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt.label}
                  type="button"
                  onClick={() => applyQuickPrompt(prompt)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                >
                  <Sparkles className="h-4 w-4 text-blue-700" />
                  {prompt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[420px] space-y-4 overflow-y-auto p-5">
            {messages.map((item) => (
              <div key={item.id} className={item.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={[
                    "max-w-[78%] rounded-xl px-4 py-3 text-sm leading-6",
                    item.role === "user"
                      ? "bg-blue-700 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700",
                  ].join(" ")}
                >
                  {item.content}
                </div>
              </div>
            ))}
            {loading ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Assistant đang xử lý
                </div>
              </div>
            ) : null}
          </div>

          <form onSubmit={submit} className="border-t border-slate-200 p-5">
            <div className="grid gap-3 lg:grid-cols-4">
              <SlotInput label="Vị trí" value={slotDraft.keyword} onChange={(value) => updateSlot("keyword", value)} />
              <SlotInput label="Cấp bậc" value={slotDraft.level} onChange={(value) => updateSlot("level", value)} />
              <SlotInput label="Địa điểm" value={slotDraft.location} onChange={(value) => updateSlot("location", value)} />
              <SlotInput label="Lương" value={slotDraft.salaryRange} onChange={(value) => updateSlot("salaryRange", value)} />
              <SlotInput label="Title job" value={slotDraft.title} onChange={(value) => updateSlot("title", value)} />
              <SlotInput label="Số vòng" value={slotDraft.roundCount} onChange={(value) => updateSlot("roundCount", value)} />
              <SlotInput label="Job ID" value={slotDraft.jobId} onChange={(value) => updateSlot("jobId", value)} />
              <SlotInput label="Application ID" value={slotDraft.applicationId} onChange={(value) => updateSlot("applicationId", value)} />
              <SlotInput label="Ngày PV" value={slotDraft.proposedDate} onChange={(value) => updateSlot("proposedDate", value)} />
              <SlotInput label="Giờ PV" value={slotDraft.proposedTime} onChange={(value) => updateSlot("proposedTime", value)} />
              <div className="lg:col-span-2">
                <label className="text-xs font-bold uppercase text-slate-500">Mô tả / JD content</label>
                <input
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  value={slotDraft.description}
                  onChange={(event) => updateSlot("description", event.target.value)}
                />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <textarea
                rows={3}
                className="min-h-[92px] flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ví dụ: Tạo JD cho vị trí này, tạo job từ thông tin này, tạo draft social..."
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-w-28 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-bold text-white disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                Gửi
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <StatusPanel response={lastResponse} />

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">Missions</h2>
              {timelineLoading ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : null}
            </div>
            <div className="mt-4 space-y-2">
              {missions.map((mission) => (
                <button
                  key={mission.missionId}
                  type="button"
                  onClick={() => selectMission(mission.missionId)}
                  className={[
                    "w-full rounded-lg border px-3 py-3 text-left text-sm transition",
                    selectedMissionId === mission.missionId
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-black text-slate-900">{mission.missionType}</span>
                    <StatusBadge status={mission.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{mission.currentStep || "Chưa có bước cụ thể"}</p>
                </button>
              ))}
              {!missions.length ? (
                <p className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">
                  Chưa có mission nào trong hội thoại này.
                </p>
              ) : null}
            </div>
          </section>

          <TimelinePanel timeline={timeline} />
        </aside>
      </div>
    </div>
  );
}

function SlotInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs font-bold uppercase text-slate-500">
      {label}
      <input
        className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm normal-case text-slate-900 outline-none focus:border-blue-500"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function StatusPanel({ response }: { response: ManagerChatResponse | null }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5 text-blue-700" />
        <h2 className="text-lg font-black text-slate-900">Agent State</h2>
      </div>
      {!response ? (
        <p className="mt-4 text-sm leading-6 text-slate-500">Gửi tin nhắn đầu tiên để tạo conversation và theo dõi trạng thái mission.</p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Intent" value={response.intent} />
            <Info label="Status" value={response.status || "--"} />
            <Info label="Conversation" value={response.conversationId} />
            <Info label="Mission" value={response.missionId || "--"} />
          </div>
          <KeyValue title="Filled slots" payload={response.filledSlots} />
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Missing slots</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {response.missingSlots.length ? response.missingSlots.map((slot) => (
                <span key={slot} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">{slot}</span>
              )) : <span className="text-sm text-slate-500">Không còn slot thiếu.</span>}
            </div>
          </div>
          <KeyValue title="Tool payload" payload={response.toolPayload} />
        </div>
      )}
    </section>
  );
}

function TimelinePanel({ timeline }: { timeline: ManagerMissionTimeline | null }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <MessageSquareText className="h-5 w-5 text-blue-700" />
        <h2 className="text-lg font-black text-slate-900">Timeline</h2>
      </div>
      {!timeline ? (
        <p className="mt-4 text-sm leading-6 text-slate-500">Chọn một mission để xem lịch sử decision, tool call và status change.</p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-black text-slate-900">{timeline.missionType}</p>
              <StatusBadge status={timeline.status} />
            </div>
            {timeline.pendingQuestion ? <p className="mt-2 text-sm text-slate-600">{timeline.pendingQuestion}</p> : null}
          </div>
          {timeline.events.map((event) => (
            <div key={event.id} className="border-l-2 border-slate-200 pl-3">
              <div className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-slate-400" />
                <p className="text-sm font-black text-slate-900">{event.eventType}</p>
              </div>
              <p className="mt-1 text-xs text-slate-500">{formatDate(event.createdAt)}</p>
              <KeyValue title="Payload" payload={event.payload} compact />
            </div>
          ))}
          {!timeline.events.length ? <p className="text-sm text-slate-500">Timeline chưa có event.</p> : null}
        </div>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const completed = status === "COMPLETED";
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black",
        completed ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700",
      ].join(" ")}
    >
      {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
      {status}
    </span>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
      <p className="mt-1 truncate font-black text-slate-900">{value}</p>
    </div>
  );
}

function KeyValue({ title, payload, compact = false }: { title: string; payload: AgentPayload; compact?: boolean }) {
  const entries = Object.entries(payload || {}).filter(([, value]) => value !== null && value !== "");
  return (
    <div className={compact ? "mt-2" : ""}>
      <p className="text-xs font-bold uppercase text-slate-500">{title}</p>
      {entries.length ? (
        <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
          {entries.slice(0, 8).map(([key, value]) => (
            <div key={key} className="grid grid-cols-[110px_1fr] gap-2">
              <span className="font-bold text-slate-500">{key}</span>
              <span className="break-words text-slate-700">{formatValue(value)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-500">Chưa có dữ liệu.</p>
      )}
    </div>
  );
}

function buildSlots(draft: SlotDraft): AgentSlots {
  const raw: Record<keyof SlotDraft, string> = draft;
  const slots: AgentSlots = {};
  for (const [key, value] of Object.entries(raw)) {
    const cleanValue = value.trim();
    if (!cleanValue) continue;
    slots[key] = key === "roundCount" && /^\d+$/.test(cleanValue) ? Number(cleanValue) : cleanValue;
  }
  return slots;
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return String(value);
}

function formatDate(value: string | null): string {
  if (!value) return "--";
  return new Date(value).toLocaleString("vi-VN");
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Có lỗi xảy ra";
}
