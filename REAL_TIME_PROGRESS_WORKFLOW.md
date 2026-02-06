# Real-Time Analysis Progress Workflow

This document details the architectural workflow for the Real-Time Analysis Progress feature, which uses Server-Sent Events (SSE) to stream updates from the Node.js backend to the React frontend.

## 1. Initiation Phase

1.  **User Action**: The user selects the **Solution.zip** and **Student.zip** files in the frontend (`Home.jsx`) and clicks the "Analyze" button.
2.  **API Request**: The frontend sends a `POST` request to `http://127.0.0.1:3000/compare` with the uploaded files.
3.  **Backend Response**:
    *   The backend accepts the upload.
    *   Generates a unique `runId` (timestamp-based).
    *   **Crucially**: It *immediately* returns this `runId` to the frontend without waiting for the analysis to finish.
    *   It triggers the `processAnalysis(runId, ...)` function to run asynchronously in the background.

## 2. Connection Phase (The Handshake)

1.  **State Update**: The frontend receives the `runId`. It sets the `currentRunId` state, which causes the `ProgressDisplay` component to mount (and hides the upload form).
2.  **SSE Connection**:
    *   The `ProgressDisplay` component uses the `useEffect` hook to open a new `EventSource` connection to `http://127.0.0.1:3000/events/:runId`.
3.  **Client Registration**:
    *   The backend receives this connection request.
    *   It stores the response object (`res`) in a global `clients` object, keyed by `runId`.
    *   It establishes a keep-alive connection (Heartbeat) to prevent timeouts.

## 3. Streaming Phase (The "Blue Neon" Loop)

As the `processAnalysis` function runs on the backend, it uses a helper function `notifyClient(runId, eventType, data)` to push data to the frontend.

### Event Types Used:

*   **`log`**: Generic log messages (e.g., "Extracting zip...", "Server ready...").
*   **`progress`**: Updates the overall percentage (0-100%) and the current stage (e.g., `processing_students`).
*   **`current_student`**: specific metadata about the student currently being processed (e.g., "Project 1 of 5").
*   **`error`**: Critical failures that need to be shown to the user.
*   **`complete`**: Sent when the entire batch is finished. Contains the final JSON results.

### Frontend Visualization (`ProgressDisplay.jsx`):

*   **Neon Spinner**:
    *   CSS rotates a ring of 12 generated dots (`.dot`).
    *   The `progress` state controls the percentage number displayed in the `.center-text`.
*   **Status Text**:
    *   Displays the current activity based on the `activeStage` state.
    *   If processing students, it shows "Project X of Y".

## 4. Completion Phase

1.  **Backend Finalization**:
    *   The analysis loop finishes.
    *   The backend calculates total timings.
    *   It emits the `complete` event containing the full `results` array.
2.  **Frontend Teardown**:
    *   `ProgressDisplay` receives the `complete` event.
    *   It sets progress to 100%.
    *   It calls `eventSource.close()` to terminate the connection.
    *   It waits 1 second (animation delay) and then calls `onComplete(data)`.
3.  **Result Display**:
    *   `Home.jsx` receives the final data.
    *   It unmounts `ProgressDisplay`.
    *   It mounts the `Results` component to show the detailed report.

## Technical Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend (Home)
    participant Frontend (Progress)
    participant Backend (API)
    participant Backend (Worker)

    User->>Frontend (Home): Upload & Analyze
    Frontend (Home)->>Backend (API): POST /compare
    Backend (API)-->>Frontend (Home): Returns { runId: 123 }
    Backend (API)->>Backend (Worker): Start processAnalysis() (Async)
    
    Frontend (Home)->>Frontend (Progress): Mount ProgressDisplay(runId)
    Frontend (Progress)->>Backend (API): GET /events/123 (SSE)
    Backend (API)-->>Frontend (Progress): Connection Opened
    
    loop Analysis Process
        Backend (Worker)->>Frontend (Progress): event: log ("Extracting...")
        Backend (Worker)->>Frontend (Progress): event: progress (10%)
        Backend (Worker)->>Frontend (Progress): event: current_student ("Student A")
        Frontend (Progress)->>Frontend (Progress): Update Neon Spinner & Text
    end
    
    Backend (Worker)->>Frontend (Progress): event: complete ({ results: [...] })
    Frontend (Progress)->>Frontend (Progress): Close Connection
    Frontend (Progress)->>Frontend (Home): onComplete(results)
    Frontend (Home)->>User: Show Results Component
```
