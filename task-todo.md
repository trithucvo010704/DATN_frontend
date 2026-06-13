# Task Todo - Phase 8 Agent Frontend Integration

Tai lieu nay duoc lap theo `frontend/AGENTS.md` cho Phase 8.

---

## 1. Muc Tieu Phase 8

- [x] Tich hop API contract moi cua backend Phase 7 vao frontend.
- [x] Them service typed cho Recruitment Manager Agent:
  - `POST /api/agent/chat`
  - `GET /api/agent/conversations/{conversationId}/missions`
  - `GET /api/agent/missions/{missionId}/timeline`
- [x] Them dashboard page `/dashboard/assistant` de HR chat voi Recruitment Assistant.
- [x] UI cho phep gui structured slots kem message.
- [x] UI hien mission status, filled/missing slots, tool payload va timeline events.
- [x] Them link nav trong Sidebar.
- [x] Verify bang lint/build.

---

## 2. File Can Tao/Sua

### Service

- [x] [MODIFY] `src/shared/services/agent.service.ts`

### UI

- [x] [NEW] `src/app/dashboard/assistant/page.tsx`
- [x] [MODIFY] `src/components/Sidebar.tsx`

### Docs

- [x] [NEW] `docs/agent-core-phase-8-frontend-report.md`
- [x] [MODIFY] `task-todo.md`

---

## 3. Pseudocode

```text
AssistantPage:
  state: conversationId, selectedMissionId, messages, slotDraft, missions, timeline
  onSubmit:
    request = { conversationId, missionId, message, slots: compact(slotDraft) }
    response = AgentService.chat(request)
    append user + assistant messages
    sync conversationId / selectedMissionId
    fetch missions/timeline

  right panel:
    show status, waitingForUser, filledSlots, missingSlots, toolPayload
    show mission list
    show selected mission timeline events
```

---

## 4. Test/Verification

- [x] `npm run lint`
- [x] `npm run build`
- [ ] Neu dev server kha dung: browser check `/dashboard/assistant`.

---

## 5. Guardrails

- Khong doi backend contract.
- Khong them `any` trong code moi.
- Khong tao UI gia: neu chua co conversation/mission thi hien empty state ro rang.
- Social/tool side-effect van do backend guardrail quan ly; frontend chi gui request chat/slots.
