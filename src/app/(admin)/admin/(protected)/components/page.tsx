"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Play, Edit, Trash2, X, ArrowUpDown } from "lucide-react";
import { getAdminComponents } from "@/lib/admin/components/queries";
import { deleteComponent } from "@/lib/admin/components/mutations";
import { componentRegistry } from "@/lib/registry/components";
import { LivePreviewIframe } from "@/components/admin/preview/LivePreviewIframe";
import { ComponentOrderEditor } from "@/components/admin/ComponentOrderEditor";

type SchemaDefault = { variable: string; defaultValue?: string };

/** CSS variables a component's schema defaults set, as the card preview applies them. */
function getDefaultOverrides(registryId: string, schemaDefinition?: SchemaDefault[] | null): Record<string, string> {
  const schema =
    schemaDefinition && schemaDefinition.length > 0
      ? schemaDefinition
      : componentRegistry[registryId]?.schema_definition || [];
  const overrides: Record<string, string> = {};
  schema.forEach((config: SchemaDefault) => {
    if (config.variable && config.defaultValue !== undefined) {
      overrides[config.variable] = config.defaultValue;
    }
  });
  return overrides;
}

export default function AdminComponentsPage() {
  const [components, setComponents] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState("");
  const [componentToDelete, setComponentToDelete] = useState<any>(null);
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [reorderFocusId, setReorderFocusId] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState("");
  const [columns, setColumns] = useState(3);

  // Column count follows the public gallery's breakpoints.
  useEffect(() => {
    const updateColumns = () => {
      const width = window.innerWidth;
      setColumns(width < 768 ? 1 : width < 1024 ? 2 : 3);
    };
    updateColumns();
    window.addEventListener("resize", updateColumns);
    return () => window.removeEventListener("resize", updateColumns);
  }, []);

  const loadComponents = async () => {
    setIsLoaded(false);
    setError("");
    try {
      const data = await getAdminComponents(true);
      setComponents(data || []);
    } catch (err: any) {
      setError(err.message || "Failed to load components");
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    loadComponents();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!componentToDelete) return;
    try {
      await deleteComponent(componentToDelete.id);
      const data = await getAdminComponents(true);
      setComponents(data || []);
      setComponentToDelete(null);
    } catch (err: any) {
      alert("Failed to delete component: " + err.message);
    }
  };

  const openReorder = (focusId: string | null = null) => {
    setReorderFocusId(focusId);
    setIsReorderOpen(true);
  };

  const handleOrderSaved = (orderedIds: string[]) => {
    const byId = new Map(components.map((comp) => [comp.id, comp]));
    setComponents(orderedIds.flatMap((id, order) => {
      const comp = byId.get(id);
      return comp ? [{ ...comp, order }] : [];
    }));
    setIsReorderOpen(false);
    setOrderNotice("Order saved");
    setTimeout(() => setOrderNotice(""), 2500);
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F9FB] relative">
      <header className="h-[63px] bg-[#FBFCFD] border-b border-[#DEE1E4] px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-[#454545]">Components</h1>
          {orderNotice && (
            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full animate-in fade-in duration-200">
              {orderNotice}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {isLoaded && components.length > 1 && !isReorderOpen && (
            <button
              type="button"
              onClick={() => openReorder()}
              className="bg-[#FBFCFD] border border-[#DEE1E4] hover:bg-[#EEF1F4] text-[#454545] px-4 py-2 rounded-[44px] text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#7D7F82]" />
              <span>Reorder</span>
            </button>
          )}
          <Link
            href="/admin/figma-capture"
            className="bg-white border border-[#DEE1E4] hover:bg-[#F7F9FB] text-[#1F2123] px-4 py-2.5 rounded-[44px] text-sm font-medium transition-colors shadow-2xs"
          >
            Figma Payloads
          </Link>
          <Link
            href="/admin/components/create"
            className="bg-[#1F2123] text-white px-5 py-2.5 rounded-[44px] text-sm font-medium transition-opacity hover:opacity-90"
          >
            Create component
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col">
        {error && (
          <div className="mb-4 p-4 text-red-600 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={loadComponents}
              className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoaded ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-[#F1F1F2] border border-[#DEE1E4] rounded-[32px] h-[270px] animate-pulse px-5 py-4 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-16 h-5 bg-black/5 rounded" />
                  <div className="w-10 h-5 bg-black/5 rounded" />
                </div>
                <div className="h-[140px] bg-black/5 rounded-[16px]" />
                <div className="w-36 h-5 bg-black/5 rounded" />
              </div>
            ))}
          </div>
        ) : components.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <h2 className="font-title font-bold text-[32px] sm:text-[44px] text-[#454545] tracking-[-0.02em] mb-8 text-center max-w-[600px]">
              Start your component creation journey
            </h2>
            <Link
              href="/admin/components/create"
              className="bg-[#1F2123] text-white px-8 py-4 rounded-[44px] font-medium text-base transition-opacity hover:opacity-90"
            >
              Create component
            </Link>
          </div>
        ) : isReorderOpen ? (
          <ComponentOrderEditor
            items={components.map((comp) => ({
              id: comp.id,
              title: comp.title,
              status: comp.status,
              order: typeof comp.order === "number" ? comp.order : null,
              created_at: comp.created_at,
              category: componentRegistry[comp.registry_id]?.category,
              registryId: comp.registry_id,
              previewStyle: getDefaultOverrides(comp.registry_id, comp.schema_definition) as React.CSSProperties,
            }))}
            focusId={reorderFocusId}
            onCancel={() => setIsReorderOpen(false)}
            onSaved={handleOrderSaved}
          />
        ) : (
          // Same masonry as the public gallery: cards dealt into columns left to right, so #1, #2, #3
          // sit across the top and each card keeps its natural height.
          <div className="flex gap-[24px] w-full items-start">
            {Array.from({ length: columns }, (_, column) => (
              <div key={column} className="flex flex-col gap-[24px] flex-1 min-w-0">
                {components.map((comp, index) => {
                  if (index % columns !== column) return null;
                  const isPublish = comp.status === "published";
                  const registryEntry = componentRegistry[comp.registry_id];
                  const RegisteredComponent = registryEntry?.component;
                  const previewSnippets = {
                    html: comp.preview_html ?? undefined,
                    css: comp.preview_css ?? undefined,
                  };
                  const hasHtmlPreview = comp.source_type !== "react" &&
                    Boolean(previewSnippets.html?.trim() || previewSnippets.css?.trim());

                  const defaultOverrides = getDefaultOverrides(comp.registry_id, comp.schema_definition);
              
                  return (
                    <div key={comp.id} className="bg-[#F1F1F2] border border-[#DEE1E4] flex flex-col gap-px items-start relative rounded-[32px] w-full min-h-[251px] overflow-clip">

                      {/* Card Header (Status + Actions) */}
                      <div className="flex items-center justify-between py-[8px] pl-[16px] pr-[8px] min-h-[50px] relative z-10 w-full shrink-0">
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center px-[8px] py-[4px] rounded-[4px] shrink-0 ${isPublish ? "bg-[#00963d]" : comp.status === "archived" ? "bg-red-500 text-white" : "bg-[#FBFCFD] border border-[#DEE1E4]"}`}>
                            <p className={`font-work font-normal leading-[1.2] text-[13px] whitespace-nowrap ${isPublish || comp.status === "archived" ? "text-white" : "text-[#7D7F82]"}`}>
                              {comp.status.charAt(0).toUpperCase() + comp.status.slice(1)}
                            </p>
                          </div>
                      
                          {/* Position: opens Reorder mode at this component */}
                          <button
                            type="button"
                            onClick={() => openReorder(comp.id)}
                            className="ml-1.5 text-[11px] font-mono font-semibold text-[#454545] bg-[#EEF1F4] px-1.5 py-0.5 rounded-[4px] border border-[#DEE1E4] hover:bg-[#E4E7EB] hover:border-[#C9CDD2] transition-colors cursor-pointer"
                            title={`Position #${index + 1}. Click to reorder`}
                            aria-label={`Position ${index + 1}. Reorder components`}
                          >
                            #{index + 1}
                          </button>
                        </div>
                    
                        <div className="flex gap-[6px] items-center relative shrink-0 text-[#454545]">
                          <Link href={`/admin/components/${comp.id}/edit`} className="flex items-center justify-center w-[34px] h-[34px] rounded-full hover:bg-black/5 transition-colors">
                            <Edit className="w-[18px] h-[18px]" />
                          </Link>
                          <button 
                            onClick={() => setComponentToDelete(comp)}
                            className="flex items-center justify-center w-[34px] h-[34px] rounded-full hover:bg-red-50 text-[#454545] hover:text-red-500 transition-colors"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-[18px] h-[18px]" />
                          </button>
                        </div>
                      </div>
                  
                      {/* Preview Area: sized like the public gallery card, so the whole component shows */}
                      <div className="relative w-full flex-1 flex items-center justify-center min-h-[151px] py-3 px-2 overflow-hidden">
                        <div className="w-full flex items-center justify-center scale-[0.9]">
                          {RegisteredComponent ? (
                            <div
                              style={defaultOverrides as React.CSSProperties}
                              className="w-full flex items-center justify-center pointer-events-auto"
                            >
                              <RegisteredComponent />
                            </div>
                          ) : (
                            <div className={`w-full pointer-events-none ${hasHtmlPreview ? "h-60" : "h-[136px]"}`}>
                              <LivePreviewIframe
                                sourceType={comp.source_type}
                                snippets={previewSnippets}
                                schemaDefinition={comp.schema_definition}
                                overrides={defaultOverrides}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                  
                      {/* Card Footer */}
                      <div className="flex items-center justify-between px-[20px] py-[12px] h-[48px] mt-auto relative z-10 w-full shrink-0">
                        <p className="font-sans font-medium leading-[1.2] text-[20px] text-[#454545] whitespace-nowrap truncate">
                          {comp.title}
                        </p>
                      </div>

                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {componentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] shadow-xl w-full max-w-[400px] p-6 flex flex-col relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setComponentToDelete(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 text-[#7D7F82] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            
            <h3 className="font-title font-bold text-[22px] text-[#1F2123] mb-2 leading-tight">
              Delete component permanently?
            </h3>
            <p className="font-sans text-[15px] text-[#7D7F82] leading-relaxed mb-8">
              Are you sure you want to delete <strong className="text-[#1F2123] font-semibold">{componentToDelete.title}</strong>? This action cannot be undone and it will be permanently removed from your library.
            </p>
            
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setComponentToDelete(null)}
                className="flex-1 px-4 py-3 rounded-[32px] font-sans font-medium text-[15px] bg-[#EEF1F4] text-[#454545] hover:bg-[#DEE1E4] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-3 rounded-[32px] font-sans font-medium text-[15px] bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
