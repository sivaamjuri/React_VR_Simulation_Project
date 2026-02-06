import { useState } from 'react';
import CoolTip from '../CoolTip/CoolTip';
import './Results.css';

const Results = ({ data }) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    if (!data || !data.results) return null;

    const currentProject = data.results[selectedIndex];

    return (
        <div className="results-container">
            <div className="batch-summary glass-panel">
                <h2>Batch Analysis Results</h2>
                <div className="overall-stats">
                    <CoolTip text="Total number of student submissions processed in this run.">
                        <div className="stat-card">
                            <span className="label">Total Projects</span>
                            <span className="value">{data.results.length}</span>
                        </div>
                    </CoolTip>
                    <CoolTip text="Total time taken for the entire batch analysis from start to finish.">
                        <div className="stat-card">
                            <span className="label">Total Run Time</span>
                            <span className="value">{data.timings.overall}</span>
                        </div>
                    </CoolTip>
                </div>

                <div className="projects-list">
                    {data.results.map((res, idx) => (
                        <CoolTip key={idx} text={res.studentName} className="project-tab-tooltip">
                            <div
                                className={`project-tab ${selectedIndex === idx ? 'active' : ''} ${res.status === 'error' ? 'error' : ''}`}
                                onClick={() => setSelectedIndex(idx)}
                            >
                                <span className="p-name">{res.studentName}</span>
                                {res.status === 'success' ? (
                                    <span className="p-score">{res.overallScore}%</span>
                                ) : (
                                    <span className="p-error">Failed</span>
                                )}
                            </div>
                        </CoolTip>
                    ))}
                </div>
            </div>

            {currentProject && (
                <div className="detail-view glass-panel">
                    <div className="project-header">
                        <div className="header-text">
                            <span className="badge">Detailed Report</span>
                            <CoolTip text={currentProject.studentName}>
                                <h3>{currentProject.studentName}</h3>
                            </CoolTip>
                        </div>
                        {currentProject.status === 'success' && (
                            <CoolTip text="The overall similarity score calculated by comparing pixel differences across all captured pages.">
                                <div className="big-score-card">
                                    <div className="score-circle">
                                        <svg viewBox="0 0 36 36" className="circular-chart">
                                            <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                            <path className="circle" style={{ strokeDasharray: `${currentProject.overallScore}, 100` }} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                            <text x="18" y="20.35" className="percentage">{currentProject.overallScore}%</text>
                                        </svg>
                                    </div>
                                    <span className="score-label">Match Accuracy</span>
                                </div>
                            </CoolTip>
                        )}
                    </div>

                    {currentProject.timings && (
                        <div className="timings-grid">
                            <CoolTip text="Time taken to extract the student's ZIP file.">
                                <div className="timing-item">
                                    <span className="t-label">Unzip</span>
                                    <span className="t-value">{currentProject.timings.unzip || '0.00s'}</span>
                                </div>
                            </CoolTip>
                            <CoolTip text="Time taken to install dependencies and start the local server.">
                                <div className="timing-item">
                                    <span className="t-label">Setup</span>
                                    <span className="t-value">{currentProject.timings.setup}</span>
                                </div>
                            </CoolTip>
                            <CoolTip text="Time taken to navigate to pages and capture full-page screenshots.">
                                <div className="timing-item">
                                    <span className="t-label">Capture</span>
                                    <span className="t-value">{currentProject.timings.screenshot}</span>
                                </div>
                            </CoolTip>
                            <CoolTip text="Time taken to perform pixel-by-pixel image comparison.">
                                <div className="timing-item">
                                    <span className="t-label">Compare</span>
                                    <span className="t-value">{currentProject.timings.comparison}</span>
                                </div>
                            </CoolTip>
                            <CoolTip text="Total processing time for this specific student.">
                                <div className="timing-item total">
                                    <span className="t-label">Total</span>
                                    <span className="t-value">{currentProject.timings.total}</span>
                                </div>
                            </CoolTip>
                        </div>
                    )}

                    {currentProject.status === 'error' ? (
                        <div className="error-box">
                            <div className="error-icon">⚠️</div>
                            <h4>Analysis Failed</h4>
                            <p>{currentProject.error}</p>
                        </div>
                    ) : (
                        <div className="comparison-stack">
                            {Object.entries(currentProject.pages).map(([name, info], index) => (
                                <div key={index} className="comparison-card">
                                    <div className="card-header">
                                        <div className="name-box">
                                            <span className="route-icon">🔗</span>
                                            <CoolTip text={`Route: ${name === 'Home Page' ? '/' : name}`}>
                                                <h4>{name}</h4>
                                            </CoolTip>
                                        </div>
                                        <CoolTip text="Similarity percentage for this specific page.">
                                            <div className="mini-score">{info.score}% match</div>
                                        </CoolTip>
                                    </div>

                                    <div className="visual-grid">
                                        <CoolTip text="The expected output from the Solution files.">
                                            <div className="view-container">
                                                <div className="view-label">Reference Solution</div>
                                                <div className="image-wrapper">
                                                    <img src={`http://127.0.0.1:3000${info.solutionImage}`} alt="Solution" />
                                                </div>
                                            </div>
                                        </CoolTip>

                                        <CoolTip text="The actual output rendered by the Student's code.">
                                            <div className="view-container student">
                                                <div className="view-label">Student Submission</div>
                                                <div className="image-wrapper">
                                                    <img src={`http://127.0.0.1:3000${info.studentImage}`} alt="Student" />
                                                </div>
                                            </div>
                                        </CoolTip>

                                        <CoolTip text="Visual difference map. Red pixels indicate mismatches between Solution and Student.">
                                            <div className="view-container diff">
                                                <div className="view-label">Visual Differences</div>
                                                <div className="image-wrapper">
                                                    <img src={`http://127.0.0.1:3000${info.diffImage}`} alt="Difference" />
                                                </div>
                                            </div>
                                        </CoolTip>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Results;
