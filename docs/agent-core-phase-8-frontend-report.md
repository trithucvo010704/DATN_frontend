# Agent Core Phase 8 Frontend Report - Assistant Integration

## 1. Muc Tieu

Phase 8 ket noi frontend voi backend Agent Core Phase 7. Muc tieu la tao mot workspace rieng cho HR chat voi Recruitment Assistant, gui structured slots, xem mission status va timeline event.

## 2. Thay Doi Chinh

### Agent Service

Cap nhat `src/shared/services/agent.service.ts`:

- Them type `ManagerChatRequest`.
- Them type `ManagerChatResponse`.
- Them type `ManagerMissionTimeline`.
- Them methods:
  - `AgentService.chat`
  - `AgentService.listMissions`
  - `AgentService.getMissionTimeline`

### Dashboard Assistant Page

Them route:

```text
/dashboard/assistant
```

Tinh nang:

- Chat voi Recruitment Assistant qua `POST /api/agent/chat`.
- Gui `conversationId`, `missionId`, `message`, `slots`.
- Slot form gom cac field hay dung:
  - `keyword`
  - `level`
  - `location`
  - `salaryRange`
  - `title`
  - `description`
  - `roundCount`
  - `jobId`
  - `applicationId`
  - `proposedDate`
  - `proposedTime`
- Quick prompts cho cac luong:
  - Tao JD
  - Tao job
  - Social draft
  - Len lich phong van
- Hien `filledSlots`, `missingSlots`, `toolPayload`.
- Hien danh sach mission trong conversation.
- Hien timeline events cho mission dang chon.

### Sidebar

Them menu:

```text
AI Assistant -> /dashboard/assistant
```

## 3. Verification

Da chay thanh cong:

```bash
npm run lint
npm run build
```

Build output da co route:

```text
/dashboard/assistant
```

## 4. Ghi Chu

- Khong doi backend contract.
- Khong cham vao cac thay doi dirty cu trong auth/api/layout/package.
- Dev server check chua hoan tat vi hidden `npm` process khong kip bind port 4200 trong lan thu dau; lint va production build da pass.

## 5. De Xuat Tiep Theo

- Them approve step truoc cac mission co side effect that.
- Them auto-fill slots tu job/application detail pages.
- Them UI save/load conversation gan day.
