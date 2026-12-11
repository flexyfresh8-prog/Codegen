/**
 * NTH Forge V2 — Persistent Conversational Project Memory
 * Uses IndexedDB in browsers (including iPad Safari) with localStorage/in-memory fallback.
 */

export class ProjectMemory {
  constructor() {
    this.dbName = 'nth_forge_v2_db';
    this.storeName = 'projects';
    this.current = {
      id: 'default_project',
      originalPrompt: '',
      history: [],
      requirements: null,
      designTokens: null,
      components: [],
      lastTargetEntity: null,
      validationResults: null,
      knownErrors: []
    };
  }

  getContext() {
    return {
      hasProject: this.current.history.length > 0,
      designTokens: this.current.designTokens,
      components: this.current.components,
      requirements: this.current.requirements,
      lastTargetEntity: this.current.lastTargetEntity
    };
  }

  recordTurn(prompt, ir, tokens, components, validationResults) {
    if (!this.current.originalPrompt) this.current.originalPrompt = prompt;
    this.current.history.push({ prompt, timestamp: Date.now(), intent: ir.intent });
    this.current.requirements = ir;
    this.current.designTokens = tokens;
    this.current.components = components.map(c => c.id);
    if (ir.entities && ir.entities.length > 0) {
      this.current.lastTargetEntity = ir.entities[ir.entities.length - 1];
    }
    this.current.validationResults = validationResults;
    this.save().catch(() => {});
  }

  async save() {
    const payload = JSON.stringify(this.current);
    if (typeof indexedDB !== 'undefined') {
      try {
        await new Promise((resolve, reject) => {
          const req = indexedDB.open(this.dbName, 1);
          req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains(this.storeName)) {
              req.result.createObjectStore(this.storeName, { keyPath: 'id' });
            }
          };
          req.onsuccess = () => {
            const tx = req.result.transaction(this.storeName, 'readwrite');
            tx.objectStore(this.storeName).put(this.current);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          };
          req.onerror = () => reject(req.error);
        });
        return true;
      } catch {}
    }
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem('nth_forge_v2_project', payload); return true; } catch {}
    }
    return false;
  }

  async load() {
    if (typeof indexedDB !== 'undefined') {
      try {
        const loaded = await new Promise((resolve, reject) => {
          const req = indexedDB.open(this.dbName, 1);
          req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains(this.storeName)) {
              req.result.createObjectStore(this.storeName, { keyPath: 'id' });
            }
          };
          req.onsuccess = () => {
            const tx = req.result.transaction(this.storeName, 'readonly');
            const getReq = tx.objectStore(this.storeName).get('default_project');
            getReq.onsuccess = () => resolve(getReq.result || null);
            getReq.onerror = () => reject(getReq.error);
          };
          req.onerror = () => reject(req.error);
        });
        if (loaded) { this.current = loaded; return loaded; }
      } catch {}
    }
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem('nth_forge_v2_project');
        if (raw) { this.current = JSON.parse(raw); return this.current; }
      } catch {}
    }
    return null;
  }

  reset() {
    this.current = {
      id: 'default_project',
      originalPrompt: '',
      history: [],
      requirements: null,
      designTokens: null,
      components: [],
      lastTargetEntity: null,
      validationResults: null,
      knownErrors: []
    };
  }
}
