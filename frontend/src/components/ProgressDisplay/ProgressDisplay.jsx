import React, { useEffect, useState, useRef } from 'react';
import './ProgressDisplay.css';

const STAGES = [
    { id: 'init', label: 'Initialization' },
    { id: 'solution_prep', label: 'Preparing Solution' },
    { id: 'solution_capture', label: 'Capturing Solution Screenshots' },
    { id: 'processing_students', label: 'Processing Student Submissions' }
];

const ProgressDisplay = ({ runId, onComplete }) => {
    const [logs, setLogs] = useState([]);
    const [activeStage, setActiveStage] = useState('init');
    const [progress, setProgress] = useState(0);
    const [currentStudent, setCurrentStudent] = useState(null);
    const logContainerRef = useRef(null);

    useEffect(() => {
        if (!runId) return;

        const eventSource = new EventSource(`http://127.0.0.1:3000/events/${runId}`);

        eventSource.onopen = () => {
            addLog('Connected to progress stream...', 'log');
        };

        // Custom Event Listeners
        eventSource.addEventListener('log', (e) => {
            const data = JSON.parse(e.data);
            addLog(data.message, 'log');
        });

        eventSource.addEventListener('progress', (e) => {
            const data = JSON.parse(e.data);
            if (data.stage) setActiveStage(data.stage);
            if (data.progress) setProgress(data.progress);
            addLog(data.message, 'log');
        });

        eventSource.addEventListener('current_student', (e) => {
            const data = JSON.parse(e.data);
            setCurrentStudent(data);
        });

        eventSource.addEventListener('complete', (e) => {
            const data = JSON.parse(e.data);
            addLog('Analysis Complete!', 'success');
            setProgress(100);
            eventSource.close();
            setTimeout(() => {
                onComplete(data);
            }, 1000);
        });

        eventSource.addEventListener('error', (e) => {
            try {
                const data = JSON.parse(e.data);
                addLog(`Error: ${data.message}`, 'error');
            } catch { }
        });

        return () => {
            eventSource.close();
        };
    }, [runId]);

    const addLog = (msg, type) => {
        setLogs(prev => [...prev.slice(-49), { msg, type, time: new Date().toLocaleTimeString() }]);
    };

    // Auto-scroll logs
    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    const getStatusText = () => {
        if (activeStage === 'processing_students' && currentStudent) {
            return `Processing ${currentStudent.name}...`;
        }
        const stage = STAGES.find(s => s.id === activeStage);
        return stage ? stage.label : 'Initializing...';
    };

    const getSubStatusText = () => {
        if (activeStage === 'processing_students' && currentStudent) {
            return `Project ${currentStudent.index} of ${currentStudent.total}`;
        }
        return `${Math.round(progress)}% Complete`;
    };

    return (
        <div className="progress-overlay">
            <div className="progress-card">
                <h2>Analyzing Projects</h2>

                <div className="loader-container">
                    <div className="circle-ring">
                        {[...Array(12)].map((_, i) => (
                            <div
                                key={i}
                                className="dot"
                                style={{
                                    transform: `rotate(${i * 30}deg)` // 360 / 12 = 30deg steps
                                }}
                            ></div>
                        ))}
                    </div>

                    {/* Center Text Area */}
                    <div className="center-text">
                        <h3>{Math.round(progress)}%</h3>
                        <span>LOADING</span>
                    </div>
                </div>

                {/* Status Text Area */}
                <div className="status-area">
                    <div className="big-status">{getStatusText()}</div>
                    <div className="sub-status">{activeStage === 'processing_students' && currentStudent
                        ? `Project ${currentStudent.index} of ${currentStudent.total}`
                        : 'Please wait...'}
                    </div>
                </div>

                {/* Mini Log */}
                <div className="log-mini" ref={logContainerRef}>
                    {logs.slice(-3).map((log, i) => (
                        <div key={i} style={{ color: log.type === 'error' ? 'red' : '#00ff00' }}>
                            &gt; {log.msg}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProgressDisplay;
