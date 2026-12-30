import React, { useState, useRef } from "react";
import "./EvidenceUpload.css";
import API, { API_ORIGIN } from "../services/api";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_TOTAL_SIZE = 30 * 1024 * 1024; // 30 MB
const MAX_FILES = 3;

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg"];
const VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v", ".3gp", ".ogg"];

const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
];

const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/x-mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
  "video/x-msvideo",
  "video/avi",
  "video/msvideo",
  "video/x-m4v",
  "video/3gpp",
  "video/ogg",
];


export default function EvidenceUpload({
  files = [],
  setFiles,
  disabled = false,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);

  // --------------------------------------------------
  // Upload ONE file to backend -> Cloudinary
  // --------------------------------------------------
    const uploadFileToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await API.post("/upload/evidence", formData);

    console.log("Upload status:", response.status);
    console.log("Upload response:", response.data);

    if (!response.data.success) {
      throw new Error(
        response.data.message || "Upload failed."
      );
    }

    return {
      ...response.data.file,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
    };
  };

  // --------------------------------------------------
  // Validate and upload files
  // --------------------------------------------------
  const validateAndAddFiles = async (incomingFileList) => {
    setErrorMessage("");

    const newFilesArray = Array.from(incomingFileList);

    if (!newFilesArray.length) {
      return;
    }

    // Maximum number of files
    if (files.length + newFilesArray.length > MAX_FILES) {
      setErrorMessage(
        "You can upload a maximum of 3 evidence files."
      );
      return;
    }

    // Validate individual files
    for (const file of newFilesArray) {
      const dotIdx = file.name.lastIndexOf(".");
      const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : "";
      const mime = (file.type || "").toLowerCase();
      const isGenericMime = mime === "" || mime === "application/octet-stream";

      const isValidImage =
        IMAGE_EXTENSIONS.includes(ext) &&
        (isGenericMime || IMAGE_MIME_TYPES.includes(mime));

      const isValidVideo =
        VIDEO_EXTENSIONS.includes(ext) &&
        (isGenericMime || VIDEO_MIME_TYPES.includes(mime) || mime.startsWith("video/"));

      if (!isValidImage && !isValidVideo) {
        setErrorMessage(
          "Invalid file type. Only photos (PNG, JPG, JPEG) and videos (MP4, MOV, WEBM, MKV, AVI) are allowed."
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setErrorMessage(
          `File "${file.name}" is larger than 10 MB.`
        );
        return;
      }
    }

    // Current total size
    const currentTotalSize = files.reduce(
      (total, file) =>
        total + (file.size || file.file?.size || 0),
      0
    );

    // Incoming total size
    const incomingTotalSize = newFilesArray.reduce(
      (total, file) => total + file.size,
      0
    );

    if (
      currentTotalSize + incomingTotalSize >
      MAX_TOTAL_SIZE
    ) {
      setErrorMessage(
        "Total upload size exceeds 30 MB."
      );
      return;
    }

    // Start uploading
    setUploading(true);

    try {
      const uploadedFiles = [];

      for (const file of newFilesArray) {
        const uploadedFile =
          await uploadFileToCloudinary(file);

        uploadedFiles.push(uploadedFile);
      }

      // Add Cloudinary results to state
      setFiles((prev) => [
        ...prev,
        ...uploadedFiles,
      ]);
    } catch (error) {
      console.error(
        "Evidence upload error:",
        error
      );

      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;
      const message =
        serverMessage ||
        (status === 413
          ? "File is larger than 10 MB."
          : "Failed to upload evidence. Please try again.");

      setErrorMessage(message);
    } finally {
      setUploading(false);
    }
  };

  // --------------------------------------------------
  // File input
  // --------------------------------------------------
  const handleInputChange = (e) => {
    if (
      e.target.files &&
      e.target.files.length > 0
    ) {
      validateAndAddFiles(e.target.files);
    }

    // Allow selecting the same file again
    e.target.value = "";
  };

  // --------------------------------------------------
  // Drag & Drop
  // --------------------------------------------------
  const handleDragOver = (e) => {
    e.preventDefault();

    if (
      !disabled &&
      !uploading &&
      files.length < MAX_FILES
    ) {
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

    if (
      disabled ||
      uploading ||
      files.length >= MAX_FILES
    ) {
      return;
    }

    if (
      e.dataTransfer.files &&
      e.dataTransfer.files.length > 0
    ) {
      validateAndAddFiles(
        e.dataTransfer.files
      );
    }
  };

  // --------------------------------------------------
  // Remove file
  // --------------------------------------------------
  const removeFile = (indexToRemove) => {
    setErrorMessage("");

    setFiles((prev) =>
      prev.filter(
        (_, index) =>
          index !== indexToRemove
      )
    );
  };

  // --------------------------------------------------
  // Check video
  // --------------------------------------------------
  const isVideo = (file) => {
    const fileName = file.name || file.original_name || "";
    const dotIdx = fileName.lastIndexOf(".");
    const ext = dotIdx >= 0 ? fileName.slice(dotIdx).toLowerCase() : "";

    return (
      VIDEO_EXTENSIONS.includes(ext) ||
      file.type?.toLowerCase().startsWith("video/") ||
      file.mime_type?.toLowerCase().startsWith("video/")
    );
  };

  // --------------------------------------------------
  // Total uploaded size
  // --------------------------------------------------
  const totalSize = files.reduce(
    (total, file) =>
      total +
      (file.size ||
        file.file?.size ||
        0),
    0
  );

  const totalSizeMB = (
    totalSize /
    (1024 * 1024)
  ).toFixed(1);

  const isUploadDisabled =
    disabled ||
    uploading ||
    files.length >= MAX_FILES;

  return (
    <div className="evidence-upload-wrapper">

      {/* HEADER */}
      <div className="evidence-upload-header">
        <h4 className="evidence-upload-title">
          Media / Evidence Upload
        </h4>

        <p className="evidence-upload-subtitle">
          Upload supporting photos or videos
          to expedite review. Maximum 10 MB per file.
        </p>
      </div>

      {/* ERROR */}
      {errorMessage && (
        <div
          className="evidence-error-alert"
          role="alert"
        >
          <div className="evidence-error-left">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
              />

              <line
                x1="12"
                y1="8"
                x2="12"
                y2="12"
              />

              <line
                x1="12"
                y1="16"
                x2="12.01"
                y2="16"
              />
            </svg>

            <span>{errorMessage}</span>
          </div>

          <button
            type="button"
            className="evidence-error-dismiss"
            onClick={() =>
              setErrorMessage("")
            }
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      {/* UPLOAD STATUS */}
      {uploading && (
        <div className="evidence-uploading-message">
          Uploading evidence...
        </div>
      )}

      {/* HIDDEN FILE INPUT */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        accept=".mp4,.mov,.webm,.mkv,.avi,.m4v,.3gp,.ogg,.png,.jpg,.jpeg,video/*,image/png,image/jpeg"
        multiple
        style={{ display: "none" }}
        disabled={isUploadDisabled}
      />

      {/* PHOTO INPUT */}
      <input
        type="file"
        ref={photoInputRef}
        onChange={handleInputChange}
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        capture="environment"
        style={{ display: "none" }}
        disabled={isUploadDisabled}
      />

      {/* VIDEO INPUT */}
      <input
        type="file"
        ref={videoInputRef}
        onChange={handleInputChange}
        accept=".mp4,.mov,.webm,.mkv,.avi,.m4v,.3gp,.ogg,video/*"
        style={{ display: "none" }}
        disabled={isUploadDisabled}
      />

      {/* DROPZONE */}
      <div
        className={`evidence-dropzone ${
          dragOver ? "drag-over" : ""
        } ${
          isUploadDisabled
            ? "disabled"
            : ""
        }`}
        onClick={() => {
          if (!isUploadDisabled) {
            fileInputRef.current?.click();
          } else if (
            files.length >= MAX_FILES
          ) {
            setErrorMessage(
              "You can upload a maximum of 3 evidence files."
            );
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

        <p className="evidence-dropzone-primary-text">
          {uploading
            ? "Uploading..."
            : "Tap to upload files"}
        </p>

        <p className="evidence-dropzone-subtext">
          or drag & drop files here
        </p>

        <div className="evidence-badge-pill">
          PNG, JPG, MP4 & Videos up to 10 MB
        </div>
      </div>

      {/* PHOTO & VIDEO BUTTONS */}
      <div className="evidence-quick-actions">
        <button
          type="button"
          className="evidence-action-btn"
          onClick={() => {
            if (!isUploadDisabled) {
              photoInputRef.current?.click();
            } else if (
              files.length >= MAX_FILES
            ) {
              setErrorMessage(
                "You can upload a maximum of 3 evidence files."
              );
            }
          }}
          disabled={isUploadDisabled}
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

            <circle
              cx="12"
              cy="13"
              r="3"
            />
          </svg>

          {uploading
            ? "Uploading..."
            : "Take / Choose Photo"}
        </button>

        <button
          type="button"
          className="evidence-action-btn"
          onClick={() => {
            if (!isUploadDisabled) {
              videoInputRef.current?.click();
            } else if (
              files.length >= MAX_FILES
            ) {
              setErrorMessage(
                "You can upload a maximum of 3 evidence files."
              );
            }
          }}
          disabled={isUploadDisabled}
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
            <polygon points="23 7 16 12 23 17 23 7" />

            <rect
              x="1"
              y="5"
              width="15"
              height="14"
              rx="2"
              ry="2"
            />
          </svg>

          {uploading
            ? "Uploading..."
            : "Upload Video"}
        </button>
      </div>

      {/* UPLOADED FILES */}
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

          {/* TOTAL SIZE */}
          <div
            style={{
              fontSize: "12px",
              color: "#64748b",
              marginBottom: "10px",
            }}
          >
            {totalSizeMB} MB / 30 MB used
          </div>

          {files.map((file, index) => {

            const isVideoFile =
              isVideo(file);

            const sizeInMB = (
              (file.size ||
                file.file?.size ||
                0) /
              (1024 * 1024)
            ).toFixed(1);

            return (
              <div
                key={`${file.name}-${index}`}
                className="evidence-file-card"
              >

                <div className="evidence-file-left">

                  <div
                    className={`evidence-file-icon-box ${
                      isVideoFile
                        ? "video"
                        : ""
                    }`}
                  >

                    {isVideoFile ? (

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
                        <polygon points="23 7 16 12 23 17 23 7" />

                        <rect
                          x="1"
                          y="5"
                          width="15"
                          height="14"
                          rx="2"
                          ry="2"
                        />
                      </svg>

                    ) : (

                      <img
                        src={
                          file.url
                            ? file.url.startsWith("http")
                              ? file.url
                              : `${API_ORIGIN}${file.url}`
                            : file.file
                            ? URL.createObjectURL(file.file)
                            : ""
                        }
                        alt={file.name}
                        className="evidence-thumbnail-img"
                      />

                    )}

                  </div>

                  <div className="evidence-file-info">

                    <span
                      className="evidence-filename"
                      title={file.name}
                    >
                      {file.name}
                    </span>

                    <span className="evidence-file-meta">

                      {sizeInMB} MB •{" "}

                      <span className="evidence-status-tag">
                        Uploaded
                      </span>

                    </span>

                  </div>

                </div>

                <button
                  type="button"
                  className="evidence-delete-btn"
                  onClick={() =>
                    removeFile(index)
                  }
                  title="Remove evidence"
                  aria-label="Remove evidence"
                  disabled={disabled || uploading}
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

                    <line
                      x1="10"
                      y1="11"
                      x2="10"
                      y2="17"
                    />

                    <line
                      x1="14"
                      y1="11"
                      x2="14"
                      y2="17"
                    />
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