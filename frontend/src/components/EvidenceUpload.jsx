import React, { useRef, useState } from "react";
import "./EvidenceUpload.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_SIZE = 30 * 1024 * 1024; // 30 MB total
const MAX_FILES = 3;

const ALLOWED_EXTENSIONS = [".mp3", ".png", ".jpg", ".jpeg"];
const ALLOWED_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "image/png",
  "image/jpeg",
];

export default function EvidenceUpload({
  files = [],
  setFiles,
  disabled = false,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);

  /**
   * Validate a list of incoming files against:
   * 1. File extension/type
   * 2. Individual file size (<= 10MB)
   * 3. Total files count (<= 3)
   * 4. Total combined size (<= 30MB)
   */
  const validateAndAddFiles = (incomingFileList) => {
    setErrorMessage("");

    const newFilesArray = Array.from(incomingFileList);
    if (!newFilesArray.length) return;

    // 1. Validate max number of files
    if (files.length + newFilesArray.length > MAX_FILES) {
      setErrorMessage("You can upload a maximum of 3 evidence files.");
      return;
    }

    // 2. Validate each file's extension, mime type, and individual size
    for (const file of newFilesArray) {
      const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
      const isExtValid = ALLOWED_EXTENSIONS.includes(ext);
      const isMimeValid = ALLOWED_MIME_TYPES.includes(file.type.toLowerCase());

      if (!isExtValid && !isMimeValid) {
        setErrorMessage(
          "Invalid file type. Only MP3, PNG, JPG and JPEG files are allowed."
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setErrorMessage("File is too large. Maximum size is 10 MB.");
        return;
      }
    }

    // 3. Validate total combined upload size
    const currentTotalSize = files.reduce((acc, f) => acc + f.size, 0);
    const incomingTotalSize = newFilesArray.reduce((acc, f) => acc + f.size, 0);

    if (currentTotalSize + incomingTotalSize > MAX_TOTAL_SIZE) {
      setErrorMessage("Total upload size exceeds 30 MB.");
      return;
    }

    // All valid -> append new files
    setFiles((prev) => [...prev, ...newFilesArray]);
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndAddFiles(e.target.files);
    }
    // Reset input value so re-selecting same file triggers change
    e.target.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled && files.length < MAX_FILES) {
      setDragOver(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || files.length >= MAX_FILES) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndAddFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (indexToRemove) => {
    setErrorMessage("");
    setFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const isAudio = (file) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    return ext === "mp3" || file.type.startsWith("audio/");
  };

  return (
    <div className="evidence-upload-wrapper">
      <div className="evidence-upload-header">
        <h4 className="evidence-upload-title">Media / Evidence Upload</h4>
        <p className="evidence-upload-subtitle">
          Upload supporting photos or audio notes to expedite review. Maximum
          10MB per file.
        </p>
      </div>

      {/* Error Alert Display */}
      {errorMessage && (
        <div className="evidence-error-alert" role="alert">
          <div className="evidence-error-left">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            className="evidence-error-dismiss"
            onClick={() => setErrorMessage("")}
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        accept=".mp3,.png,.jpg,.jpeg,audio/mpeg,image/png,image/jpeg"
        multiple
        style={{ display: "none" }}
        disabled={disabled || files.length >= MAX_FILES}
      />

      <input
        type="file"
        ref={photoInputRef}
        onChange={handleInputChange}
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        capture="environment"
        style={{ display: "none" }}
        disabled={disabled || files.length >= MAX_FILES}
      />

      {/* Dashed Dropzone Card */}
      <div
        className={`evidence-dropzone ${dragOver ? "drag-over" : ""} ${
          disabled || files.length >= MAX_FILES ? "disabled" : ""
        }`}
        onClick={() => {
          if (!disabled && files.length < MAX_FILES) {
            fileInputRef.current?.click();
          } else if (files.length >= MAX_FILES) {
            setErrorMessage("You can upload a maximum of 3 evidence files.");
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="evidence-cloud-icon-circle">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            <polyline points="12 13 12 9" />
            <polyline points="9 12 12 9 15 12" />
          </svg>
        </div>

        <p className="evidence-dropzone-primary-text">Tap to upload files</p>
        <p className="evidence-dropzone-subtext">or drag & drop files here</p>

        <div className="evidence-badge-pill">PNG, JPG, MP3 up to 10MB</div>
      </div>

      {/* Quick Action Button (Photo only - PDF/DOC option removed) */}
      <div className="evidence-quick-actions">
        <button
          type="button"
          className="evidence-action-btn"
          onClick={() => {
            if (!disabled && files.length < MAX_FILES) {
              photoInputRef.current?.click();
            } else if (files.length >= MAX_FILES) {
              setErrorMessage("You can upload a maximum of 3 evidence files.");
            }
          }}
          disabled={disabled || files.length >= MAX_FILES}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
          Take / Choose Photo
        </button>
      </div>

      {/* Uploaded Evidence List */}
      {files.length > 0 && (
        <div className="evidence-list-container">
          <div className="evidence-list-header">
            <span className="evidence-list-title">
              UPLOADED EVIDENCE ({files.length})
            </span>
            <span className="evidence-ready-indicator">
              <span className="evidence-ready-dot"></span>
              Ready to submit
            </span>
          </div>

          {files.map((file, index) => {
            const isAudioFile = isAudio(file);
            const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);

            return (
              <div key={`${file.name}-${index}`} className="evidence-file-card">
                <div className="evidence-file-left">
                  <div
                    className={`evidence-file-icon-box ${
                      isAudioFile ? "audio" : ""
                    }`}
                  >
                    {isAudioFile ? (
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                    ) : (
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="evidence-thumbnail-img"
                        onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                      />
                    )}
                  </div>

                  <div className="evidence-file-info">
                    <span className="evidence-filename" title={file.name}>
                      {file.name}
                    </span>
                    <span className="evidence-file-meta">
                      {sizeInMB} MB •{" "}
                      <span className="evidence-status-tag">Uploaded</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="evidence-delete-btn"
                  onClick={() => removeFile(index)}
                  title="Remove evidence"
                  aria-label="Remove evidence"
                  disabled={disabled}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
