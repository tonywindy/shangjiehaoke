import React, { useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import { TEACHING_TOOL_PAGES } from '../data/works-data';
import './WorksPage.css';

/**
 * 作品展示页面组件
 * 展示各种教育相关的项目和工具
 */
const WorksPage = () => {
  const previewDialog = useRef(null);
  const [preview, setPreview] = useState(null);

  function openPreview(event, work) {
    if (!work.mobilePath || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    setPreview(work);
    previewDialog.current.showModal();
  }

  return (
    <div className="works-page">
      <Navbar currentPage="works" />

      <div className="container">
        <div className="main-content">
          <div className="hero-section">
            <h1 className="hero-title">灵感积木</h1>
            <p className="hero-subtitle">在互动中看见思考生长的样子</p>
          </div>

          <div className="works-grid">
            {TEACHING_TOOL_PAGES.map((work) => (
              <a href={work.path}
                className={work.mobilePath ? 'work-item work-item-maiya' : 'work-item'}
                key={work.id}
                aria-haspopup={work.mobilePath ? 'dialog' : undefined}
                onClick={(event) => openPreview(event, work)}>
                <div className="work-image-container">
                  <img src={work.cover} alt={work.title} loading="lazy" />
                  {work.coverTitle && (
                    <div className="work-cover-title">{work.coverTitle}</div>
                  )}
                </div>
                <div className="work-info">
                  <div className="work-copy">
                    <h3>{work.title}</h3>
                    <div className="work-tags" aria-label={`${work.title}标签`}>
                      {work.tags.map((tag) => (
                        <span className="work-tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={previewDialog}
        className="work-preview"
        aria-labelledby="work-preview-title"
        onClose={() => setPreview(null)}
      >
        {preview && (
          <>
            <div className="work-preview-bar">
              <h2 id="work-preview-title">{preview.title}</h2>
              <div className="work-preview-actions">
                <a href={preview.path} target="_blank" rel="noopener">完整打开</a>
                <a href={preview.mobilePath} target="_blank" rel="noopener">手机版</a>
                <button type="button" onClick={() => previewDialog.current.close()}>关闭</button>
              </div>
            </div>
            <iframe title={preview.title} src={preview.path} allow="microphone 'self'" />
          </>
        )}
      </dialog>
    </div>
  );
};

export default WorksPage;
