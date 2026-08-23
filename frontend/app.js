'use strict';

/* =========================================================
   API configuration
   ========================================================= */

const API_BASE_URL = 'http://127.0.0.1:8000';

const ENDPOINTS = {
  health: `${API_BASE_URL}/api/health`,
  documents: `${API_BASE_URL}/api/documents`,
  upload: `${API_BASE_URL}/api/documents/upload`,
  deleteDocument: (id) => `${API_BASE_URL}/api/documents/${encodeURIComponent(id)}`,
  chat: `${API_BASE_URL}/api/chat`,
};

const HEALTH_POLL_INTERVAL_MS = 30000;
const MAX_QUERY_LENGTH = 1000;
const ALLOWED_EXTENSIONS = ['.pdf', '.txt', '.docx'];
const MAX_FILE_SIZE_MB = 10;

/* =========================================================
   DOM references
   ========================================================= */

const dom = {
  sidebar: document.getElementById('sidebar'),
  sidebarOverlay: document.getElementById('sidebarOverlay'),
  sidebarClose: document.getElementById('sidebarClose'),
  mobileMenuBtn: document.getElementById('mobileMenuBtn'),

  navChat: document.getElementById('navChat'),
  navDocuments: document.getElementById('navDocuments'),
  docCountBadge: document.getElementById('docCountBadge'),

  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),

  headerTitle: document.getElementById('headerTitle'),
  headerSubtitle: document.getElementById('headerSubtitle'),
  headerLanguageIndicator: document.getElementById('headerLanguageIndicator'),

  chatView: document.getElementById('chatView'),
  documentsView: document.getElementById('documentsView'),

  chatScroll: document.getElementById('chatScroll'),
  emptyState: document.getElementById('emptyState'),
  emptyUploadBtn: document.getElementById('emptyUploadBtn'),
  exampleGrid: document.getElementById('exampleGrid'),
  messages: document.getElementById('messages'),

  composerForm: document.getElementById('composerForm'),
  composerInput: document.getElementById('composerInput'),
  sendBtn: document.getElementById('sendBtn'),
  charCount: document.getElementById('charCount'),

  dropzone: document.getElementById('dropzone'),
  dropzoneInner: document.getElementById('dropzoneInner'),
  dropzoneProgress: document.getElementById('dropzoneProgress'),
  progressLabel: document.getElementById('progressLabel'),
  progressFileName: document.getElementById('progressFileName'),
  browseBtn: document.getElementById('browseBtn'),
  fileInput: document.getElementById('fileInput'),

  documentsList: document.getElementById('documentsList'),
  documentsEmpty: document.getElementById('documentsEmpty'),
  documentsCount: document.getElementById('documentsCount'),

  deleteModalOverlay: document.getElementById('deleteModalOverlay'),
  deleteModalFilename: document.getElementById('deleteModalFilename'),
  deleteCancelBtn: document.getElementById('deleteCancelBtn'),
  deleteConfirmBtn: document.getElementById('deleteConfirmBtn'),

  toastContainer: document.getElementById('toastContainer'),

  settingsBtn: document.getElementById('settingsBtn'),
};

/* =========================================================
   Application state
   ========================================================= */

const state = {
  view: 'chat',
  documents: [],
  messages: [],
  isSending: false,
  isUploading: false,
  backendHealthy: null,
  pendingDeleteId: null,
};

/* =========================================================
   Icon helper
   ========================================================= */

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/* =========================================================
   Health check
   ========================================================= */

async function checkHealth() {
  try {
    const response = await fetch(ENDPOINTS.health);

    if (!response.ok) throw new Error('Unhealthy response');

    await response.json();

    state.backendHealthy = true;
    dom.statusDot.classList.remove('is-down');
    dom.statusDot.classList.add('is-healthy');
    dom.statusText.textContent = 'System operational';
  } catch (err) {
    state.backendHealthy = false;
    dom.statusDot.classList.remove('is-healthy');
    dom.statusDot.classList.add('is-down');
    dom.statusText.textContent = 'System unavailable';
  }
}

function startHealthPolling() {
  checkHealth();
  setInterval(checkHealth, HEALTH_POLL_INTERVAL_MS);
}

/* =========================================================
   View switching
   ========================================================= */

function setView(view) {
  state.view = view;

  const isChat = view === 'chat';

  dom.chatView.hidden = !isChat;
  dom.documentsView.hidden = isChat;

  dom.navChat.classList.toggle('is-active', isChat);
  dom.navDocuments.classList.toggle('is-active', !isChat);
  dom.navChat.setAttribute('aria-current', isChat ? 'page' : 'false');
  dom.navDocuments.setAttribute('aria-current', !isChat ? 'page' : 'false');

  if (isChat) {
    dom.headerTitle.textContent = 'Document Intelligence';
    dom.headerSubtitle.textContent = 'Ask questions across your documents in your language.';
  } else {
    dom.headerTitle.textContent = 'Documents';
    dom.headerSubtitle.textContent = 'Upload and manage the documents your assistant can reference.';
    dom.headerLanguageIndicator.hidden = true;
  }

  closeMobileSidebar();
}

dom.navChat.addEventListener('click', () => setView('chat'));
dom.navDocuments.addEventListener('click', () => setView('documents'));
dom.emptyUploadBtn.addEventListener('click', () => setView('documents'));

/* =========================================================
   Mobile sidebar
   ========================================================= */

function openMobileSidebar() {
  dom.sidebar.classList.add('is-open');
  dom.sidebarOverlay.classList.add('is-visible');
  dom.mobileMenuBtn.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
  dom.sidebar.classList.remove('is-open');
  dom.sidebarOverlay.classList.remove('is-visible');
  dom.mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

dom.mobileMenuBtn.addEventListener('click', openMobileSidebar);
dom.sidebarClose.addEventListener('click', closeMobileSidebar);
dom.sidebarOverlay.addEventListener('click', closeMobileSidebar);

/* =========================================================
   Toasts
   ========================================================= */

const TOAST_ICONS = {
  success: 'check-circle-2',
  error: 'alert-circle',
  info: 'info',
};

function showToast(message, type = 'info', duration = 4200) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'status');

  const icon = document.createElement('i');
  icon.setAttribute('data-lucide', TOAST_ICONS[type] || TOAST_ICONS.info);

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(icon);
  toast.appendChild(text);
  dom.toastContainer.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 200);
  }, duration);
}

/* =========================================================
   Utilities
   ========================================================= */

function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extensionOf(filename) {
  const idx = filename.lastIndexOf('.');
  return idx === -1 ? '' : filename.slice(idx).toLowerCase();
}

function iconForExtension(ext) {
  switch (ext) {
    case '.pdf': return 'file-text';
    case '.docx': return 'file-type-2';
    case '.txt': return 'file';
    default: return 'file';
  }
}

function documentIdFromFilename(filename) {
  const idx = filename.lastIndexOf('.');
  return idx === -1 ? filename : filename.slice(0, idx);
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Very small, safe formatter: escapes HTML, then applies a handful
 * of Markdown-like conversions (bold, italic, inline code, line breaks,
 * simple bullet lists) so assistant answers render cleanly without
 * ever injecting raw HTML from the backend.
 */
function renderFormattedText(rawText) {
  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const escaped = escapeHtml(rawText);

  const withInlineFormatting = escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+?)`/g, '<code>$1</code>')
    .replace(/(^|\s)\*(?!\s)(.+?)(?<!\s)\*(?=\s|$)/g, '$1<em>$2</em>');

  const lines = withInlineFormatting.split('\n');
  const htmlParts = [];
  let listBuffer = [];

  const flushList = () => {
    if (listBuffer.length) {
      htmlParts.push(`<ul>${listBuffer.map((item) => `<li>${item}</li>`).join('')}</ul>`);
      listBuffer = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const bulletMatch = trimmed.match(/^[-•]\s+(.*)/);

    if (bulletMatch) {
      listBuffer.push(bulletMatch[1]);
    } else {
      flushList();
      if (trimmed) htmlParts.push(`<p>${trimmed}</p>`);
    }
  }
  flushList();

  return htmlParts.join('') || `<p>${withInlineFormatting}</p>`;
}

/* =========================================================
   Chat: rendering
   ========================================================= */

function toggleEmptyState() {
  const hasMessages = state.messages.length > 0;
  dom.emptyState.hidden = hasMessages;
  dom.messages.hidden = !hasMessages;
}

function scrollChatToBottom() {
  requestAnimationFrame(() => {
    dom.chatScroll.scrollTop = dom.chatScroll.scrollHeight;
  });
}

function appendUserMessage(text) {
  const wrap = document.createElement('div');
  wrap.className = 'message message-user';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = text;

  wrap.appendChild(bubble);
  dom.messages.appendChild(wrap);

  toggleEmptyState();
  scrollChatToBottom();
}

function appendThinkingIndicator(label) {
  const wrap = document.createElement('div');
  wrap.className = 'message message-assistant';
  wrap.id = 'thinkingIndicator';

  const head = document.createElement('div');
  head.className = 'message-assistant-head';
  head.innerHTML = `<span class="assistant-mark">P</span><span class="assistant-name">PolyRAG AI</span>`;

  const thinking = document.createElement('div');
  thinking.className = 'thinking';
  thinking.innerHTML = `
    <div class="thinking-dots"><span></span><span></span><span></span></div>
    <span class="thinking-label">${label}</span>
  `;

  wrap.appendChild(head);
  wrap.appendChild(thinking);
  dom.messages.appendChild(wrap);

  toggleEmptyState();
  scrollChatToBottom();
}

function removeThinkingIndicator() {
  const existing = document.getElementById('thinkingIndicator');
  if (existing) existing.remove();
}

function appendAssistantMessage({ answer, language, sources, variant }) {
  const wrap = document.createElement('div');
  wrap.className = 'message message-assistant';

  const head = document.createElement('div');
  head.className = 'message-assistant-head';
  head.innerHTML = `<span class="assistant-mark">P</span><span class="assistant-name">PolyRAG AI</span>`;

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  if (variant === 'blocked') bubble.classList.add('is-blocked');
  if (variant === 'error') bubble.classList.add('is-error');
  bubble.innerHTML = renderFormattedText(answer);

  const footer = document.createElement('div');
  footer.className = 'message-footer';

  if (language && language.name) {
    const langEl = document.createElement('span');
    langEl.className = 'message-language';
    langEl.textContent = `${language.name} · Document grounded`;
    footer.appendChild(langEl);
  }

  const timeEl = document.createElement('span');
  timeEl.className = 'message-timestamp';
  timeEl.textContent = formatTime(new Date());
  footer.appendChild(timeEl);

  wrap.appendChild(head);
  wrap.appendChild(bubble);
  wrap.appendChild(footer);

  if (sources && sources.length > 0) {
    const sourcesRow = document.createElement('div');
    sourcesRow.className = 'sources-row';

    sources.forEach((source) => {
      const card = document.createElement('div');
      card.className = 'source-card';

      const nameEl = document.createElement('span');
      nameEl.className = 'source-card-name';
      nameEl.textContent = source.source || 'Unknown source';
      nameEl.title = source.source || 'Unknown source';

      card.innerHTML = `<span class="source-card-label">Source</span>`;
      card.appendChild(nameEl);

      if (source.page !== null && source.page !== undefined) {
        const pageEl = document.createElement('span');
        pageEl.className = 'source-card-page';
        pageEl.textContent = `Page ${source.page}`;
        card.appendChild(pageEl);
      }

      sourcesRow.appendChild(card);
    });

    wrap.appendChild(sourcesRow);
  }

  dom.messages.appendChild(wrap);

  if (language && language.name) {
    dom.headerLanguageIndicator.hidden = false;
    dom.headerLanguageIndicator.textContent = language.name;
  }

  toggleEmptyState();
  scrollChatToBottom();
}

/* =========================================================
   Chat: composer behaviour
   ========================================================= */

function autoResizeComposer() {
  dom.composerInput.style.height = 'auto';
  dom.composerInput.style.height = `${Math.min(dom.composerInput.scrollHeight, 160)}px`;
}

function updateComposerState() {
  const length = dom.composerInput.value.length;
  dom.charCount.textContent = `${length} / ${MAX_QUERY_LENGTH}`;
  dom.charCount.classList.toggle('is-near-limit', length > MAX_QUERY_LENGTH - 50);

  const hasContent = dom.composerInput.value.trim().length > 0;
  dom.sendBtn.disabled = !hasContent || state.isSending || length > MAX_QUERY_LENGTH;
}

dom.composerInput.addEventListener('input', () => {
  autoResizeComposer();
  updateComposerState();
});

dom.composerInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    dom.composerForm.requestSubmit();
  }
});

dom.composerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = dom.composerInput.value.trim();
  if (!query || state.isSending) return;
  sendMessage(query);
});

dom.exampleGrid.addEventListener('click', (event) => {
  const card = event.target.closest('.example-card');
  if (!card) return;
  const example = card.getAttribute('data-example');
  if (example) sendMessage(example);
});

/* =========================================================
   Chat: sending
   ========================================================= */

async function sendMessage(query) {
  if (state.isSending) return;

  state.isSending = true;
  dom.composerInput.value = '';
  autoResizeComposer();
  updateComposerState();

  state.messages.push({ role: 'user', text: query });
  appendUserMessage(query);
  appendThinkingIndicator('Reading your documents…');

  try {
    const response = await fetch(ENDPOINTS.chat, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();

    removeThinkingIndicator();

    if (data.blocked) {
      state.messages.push({ role: 'assistant', text: data.answer, variant: 'blocked' });
      appendAssistantMessage({
        answer: data.answer || "That request can't be processed.",
        language: null,
        sources: [],
        variant: 'blocked',
      });
      return;
    }

    if (!data.success) {
      state.messages.push({ role: 'assistant', text: data.answer, variant: 'error' });
      appendAssistantMessage({
        answer: data.answer || "I couldn't generate an answer right now.",
        language: data.language || null,
        sources: [],
        variant: 'error',
      });
      return;
    }

    state.messages.push({ role: 'assistant', text: data.answer });
    appendAssistantMessage({
      answer: data.answer,
      language: data.language,
      sources: data.sources || [],
      variant: 'normal',
    });
  } catch (err) {
    removeThinkingIndicator();
    appendAssistantMessage({
      answer: 'PolyRAG is temporarily unavailable. Please try again in a moment.',
      language: null,
      sources: [],
      variant: 'error',
    });
  } finally {
    state.isSending = false;
    updateComposerState();
  }
}

/* =========================================================
   Documents: loading + rendering
   ========================================================= */

async function loadDocuments() {
  try {
    const response = await fetch(ENDPOINTS.documents);
    if (!response.ok) throw new Error('Failed to load documents');

    const data = await response.json();
    state.documents = data.documents || [];
    renderDocuments();
  } catch (err) {
    state.documents = [];
    renderDocuments();
    showToast("Couldn't load your documents right now.", 'error');
  }
}

function renderDocuments() {
  dom.documentsList.innerHTML = '';

  const hasDocuments = state.documents.length > 0;
  dom.documentsEmpty.hidden = hasDocuments;
  dom.documentsList.hidden = !hasDocuments;

  dom.documentsCount.textContent = hasDocuments
    ? `${state.documents.length} document${state.documents.length === 1 ? '' : 's'}`
    : '';

  dom.docCountBadge.hidden = state.documents.length === 0;
  dom.docCountBadge.textContent = String(state.documents.length);

  state.documents.forEach((doc) => {
    const ext = extensionOf(doc.filename);
    const docId = documentIdFromFilename(doc.filename);

    const row = document.createElement('div');
    row.className = 'document-row';

    const icon = document.createElement('div');
    icon.className = 'document-icon';
    icon.innerHTML = `<i data-lucide="${iconForExtension(ext)}"></i>`;

    const meta = document.createElement('div');
    meta.className = 'document-meta';

    const name = document.createElement('span');
    name.className = 'document-name';
    name.textContent = doc.filename;
    name.title = doc.filename;

    const sub = document.createElement('div');
    sub.className = 'document-sub';
    sub.innerHTML = `
      <span>${formatFileSize(doc.size_bytes)}</span>
      <span class="document-status">Processed</span>
    `;

    meta.appendChild(name);
    meta.appendChild(sub);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'document-delete';
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('aria-label', `Delete ${doc.filename}`);
    deleteBtn.innerHTML = '<i data-lucide="trash-2"></i>';
    deleteBtn.addEventListener('click', () => openDeleteModal(docId, doc.filename));

    row.appendChild(icon);
    row.appendChild(meta);
    row.appendChild(deleteBtn);

    dom.documentsList.appendChild(row);
  });

  refreshIcons();
}

/* =========================================================
   Documents: delete flow
   ========================================================= */

function openDeleteModal(documentId, filename) {
  state.pendingDeleteId = documentId;
  dom.deleteModalFilename.textContent = filename;
  dom.deleteModalOverlay.hidden = false;
  dom.deleteConfirmBtn.focus();
}

function closeDeleteModal() {
  state.pendingDeleteId = null;
  dom.deleteModalOverlay.hidden = true;
}

dom.deleteCancelBtn.addEventListener('click', closeDeleteModal);
dom.deleteModalOverlay.addEventListener('click', (event) => {
  if (event.target === dom.deleteModalOverlay) closeDeleteModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !dom.deleteModalOverlay.hidden) closeDeleteModal();
});

dom.deleteConfirmBtn.addEventListener('click', async () => {
  const documentId = state.pendingDeleteId;
  if (!documentId) return;

  dom.deleteConfirmBtn.disabled = true;

  try {
    const response = await fetch(ENDPOINTS.deleteDocument(documentId), {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Delete failed');

    showToast('Document deleted.', 'success');
    closeDeleteModal();
    await loadDocuments();
  } catch (err) {
    showToast("Couldn't delete this document. Please try again.", 'error');
  } finally {
    dom.deleteConfirmBtn.disabled = false;
  }
});

/* =========================================================
   Documents: upload flow
   ========================================================= */

function validateFile(file) {
  const ext = extensionOf(file.name);

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return 'Unsupported file type. Only PDF, TXT, and DOCX files are allowed.';
  }

  const maxBytes = MAX_FILE_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`;
  }

  return null;
}

function setUploadBusy(isBusy, label, filename) {
  state.isUploading = isBusy;
  dom.dropzone.classList.toggle('is-busy', isBusy);
  dom.dropzoneInner.hidden = isBusy;
  dom.dropzoneProgress.hidden = !isBusy;

  if (isBusy) {
    dom.progressLabel.textContent = label;
    dom.progressFileName.textContent = filename || '';
  }
}

async function uploadFile(file) {
  if (state.isUploading) return;

  const validationError = validateFile(file);
  if (validationError) {
    showToast(validationError, 'error');
    return;
  }

  setUploadBusy(true, 'Uploading…', file.name);

  const formData = new FormData();
  formData.append('file', file);

  try {
    setTimeout(() => {
      if (state.isUploading) setUploadBusy(true, 'Processing document…', file.name);
    }, 900);

    setTimeout(() => {
      if (state.isUploading) setUploadBusy(true, 'Indexing content…', file.name);
    }, 1800);

    const response = await fetch(ENDPOINTS.upload, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const detail = (data && data.detail) || "Couldn't process this document.";
      throw new Error(detail);
    }

    setUploadBusy(true, 'Ready', file.name);

    setTimeout(() => {
      setUploadBusy(false);
    }, 700);

    showToast(`${data.filename} processed · ${data.chunks_indexed} chunks indexed.`, 'success');
    await loadDocuments();
  } catch (err) {
    setUploadBusy(false);
    showToast(typeof err.message === 'string' ? err.message : "Couldn't process this document.", 'error');
  }
}

dom.browseBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  dom.fileInput.click();
});

dom.dropzone.addEventListener('click', () => {
  if (!state.isUploading) dom.fileInput.click();
});

dom.dropzone.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && !state.isUploading) {
    event.preventDefault();
    dom.fileInput.click();
  }
});

dom.fileInput.addEventListener('change', () => {
  const file = dom.fileInput.files && dom.fileInput.files[0];
  dom.fileInput.value = '';
  if (file) uploadFile(file);
});

['dragenter', 'dragover'].forEach((eventName) => {
  dom.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!state.isUploading) dom.dropzone.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((eventName) => {
  dom.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dom.dropzone.classList.remove('is-dragover');
  });
});

dom.dropzone.addEventListener('drop', (event) => {
  if (state.isUploading) return;
  const file = event.dataTransfer.files && event.dataTransfer.files[0];
  if (file) uploadFile(file);
});

/* =========================================================
   Settings placeholder
   ========================================================= */

dom.settingsBtn.addEventListener('click', () => {
  showToast('Settings are not available in this workspace yet.', 'info');
});

/* =========================================================
   Init
   ========================================================= */

function init() {
  refreshIcons();
  updateComposerState();
  toggleEmptyState();
  startHealthPolling();
  loadDocuments();
}

document.addEventListener('DOMContentLoaded', init);