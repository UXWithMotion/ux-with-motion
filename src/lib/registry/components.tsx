import React from "react";
import dynamic from "next/dynamic";
import {
  smoothTimePickerControls,
  smoothTimePickerDocs,
  smoothTimePickerSeo,
} from "./definitions/smoothTimePicker";
import { ComponentControlDefinition, ComponentDocs, ComponentSeo } from "./types";

export type ComponentRegistrySnippets = {
  html: string;
  css: string;
  nextjs?: string;
  react?: string;
};

export type ComponentRegistryEntry = {
  registryId: string;
  name: string;
  category: string;
  component: React.ComponentType<any>;
  schema_definition?: any[];
  snippets: ComponentRegistrySnippets;
  sourceRevision?: string;
  controls?: ComponentControlDefinition[];
  docs?: ComponentDocs;
  seo?: ComponentSeo;
};

const SkeletonLoader = () => (
  <div className="w-full h-full min-h-[140px] flex items-center justify-center animate-pulse">
    <div className="w-20 h-6 bg-black/5 rounded-xl" />
  </div>
);

// ─── Code-Split Component Loaders ───────────────────────────────────────────

export const SmoothTimePicker = dynamic(
  () => import("@/components/motion-components/inputs/SmoothTimePicker").then((m) => m.SmoothTimePicker),
  { loading: SkeletonLoader }
);

export const RangeTabSlider = dynamic(
  () => import("@/components/motion-components/inputs/RangeTabSlider").then((m) => m.RangeTabSlider),
  { loading: SkeletonLoader }
);

export const AIComposer = dynamic(
  () => import("@/components/motion-components/inputs/AiComposer").then((m) => m.AIComposer),
  { loading: SkeletonLoader }
);

export const SmoothCardInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothCardInput").then((m) => m.SmoothCardInput),
  { loading: SkeletonLoader }
);

export const SmoothCopyInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothCopyInput").then((m) => m.SmoothCopyInput),
  { loading: SkeletonLoader }
);

export const SmoothTagInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothTagInput").then((m) => m.SmoothTagInput),
  { loading: SkeletonLoader }
);

export const SmoothDatePicker = dynamic(
  () => import("@/components/motion-components/inputs/SmoothDatePicker").then((m) => m.SmoothDatePicker),
  { loading: SkeletonLoader }
);

export const SmoothOtpInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothOtpInput").then((m) => m.SmoothOtpInput),
  { loading: SkeletonLoader }
);

export const SmoothPasswordInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothPasswordInput").then((m) => m.SmoothPasswordInput),
  { loading: SkeletonLoader }
);

export const ProductTypeDropdown = dynamic(
  () => import("@/components/motion-components/inputs/ProductTypeDropdown").then((m) => m.ProductTypeDropdown),
  { loading: SkeletonLoader }
);

export const SmoothPhoneInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothPhoneInput").then((m) => m.SmoothPhoneInput),
  { loading: SkeletonLoader }
);

export const SmoothEmailInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothEmailInput").then((m) => m.SmoothEmailInput),
  { loading: SkeletonLoader }
);

export const PdfActionCard = dynamic(
  () => import("@/components/motion-components/cards/PdfActionCard").then((m) => m.PdfActionCard),
  { loading: SkeletonLoader }
);

export const SmoothInput = dynamic(
  () => import("@/components/motion-components/inputs/SmoothInput").then((m) => m.SmoothInput),
  { loading: SkeletonLoader }
);

export const AiSearchToggle = dynamic(
  () => import("@/components/motion-components/inputs/AiSearchToggle").then((m) => m.AiSearchToggle),
  { loading: SkeletonLoader }
);

export const LiveSessionInvite = dynamic(
  () => import("@/components/motion-components/LiveSessionInvite").then((m) => m.LiveSessionInvite),
  { loading: SkeletonLoader }
);

export const LiveSession = dynamic(
  () => import("@/components/motion-components/LiveSession").then((m) => m.LiveSession),
  { loading: SkeletonLoader }
);

export const ViewMoreEyeButton = dynamic(
  () => import("@/components/motion-components/buttons/ViewMoreEyeButton").then((m) => m.ViewMoreEyeButton),
  { loading: SkeletonLoader }
);

export const NeoDeleteButtonShowcase = dynamic(
  () => import("@/components/motion-components/buttons/NeoDeleteButton").then((m) => m.NeoDeleteButtonShowcase),
  { loading: SkeletonLoader }
);

export const ExpandableSearch = dynamic(
  () => import("@/components/motion-components/inputs/ExpandableSearch").then((m) => m.ExpandableSearch),
  { loading: SkeletonLoader }
);

export const SwipeArrowButton = dynamic(
  () => import("@/components/motion-components/buttons/SwipeArrowButton").then((m) => m.SwipeArrowButton),
  { loading: SkeletonLoader }
);

export const MotionToggle = dynamic(
  () => import("@/components/motion-components/buttons/MotionToggle").then((m) => m.MotionToggle),
  { loading: SkeletonLoader }
);

export const FourItemTabs = dynamic(
  () => import("@/components/motion-components/buttons/FourItemTabs").then((m) => m.FourItemTabs),
  { loading: SkeletonLoader }
);

export const SearchSuggestions = dynamic(
  () => import("@/components/motion-components/SearchSuggestions").then((m) => m.SearchSuggestions),
  { loading: SkeletonLoader }
);

export const StepperButton = dynamic(
  () => import("@/components/motion-components/buttons/StepperButton").then((m) => m.StepperButton),
  { loading: SkeletonLoader }
);

export const TextSwipeButton = dynamic(
  () => import("@/components/motion-components/buttons/TextSwipeButton").then((m) => m.TextSwipeButton),
  { loading: SkeletonLoader }
);

export const RunButton = dynamic(
  () => import("@/components/motion-components/buttons/RunButton").then((m) => m.RunButton),
  { loading: SkeletonLoader }
);

export const SendButton = dynamic(
  () => import("@/components/motion-components/buttons/SendButton").then((m) => m.SendButton),
  { loading: SkeletonLoader }
);

export const BookmarkButton = dynamic(
  () => import("@/components/motion-components/buttons/BookmarkButton").then((m) => m.BookmarkButton),
  { loading: SkeletonLoader }
);

export const BubbleArrowButton = dynamic(
  () => import("@/components/motion-components/buttons/BubbleArrowButton").then((m) => m.BubbleArrowButton),
  { loading: SkeletonLoader }
);

export const InteractiveFace = dynamic(
  () => import("@/components/motion-components/InteractiveFace"),
  { loading: SkeletonLoader }
);

export const ImageGeneration = dynamic(
  () => import("@/components/motion-components/ImageGeneration"),
  { loading: SkeletonLoader }
);

export const ContinueButton = dynamic(
  () => import("@/components/motion-components/buttons/ContinueButton").then((m) => m.ContinueButton),
  { loading: SkeletonLoader }
);

export const GenerateButton = dynamic(
  () => import("@/components/motion-components/buttons/GenerateButton").then((m) => m.GenerateButton),
  { loading: SkeletonLoader }
);

export const AcceptButton = dynamic(
  () => import("@/components/motion-components/buttons/AcceptButton").then((m) => m.AcceptButton),
  { loading: SkeletonLoader }
);

export const GetAccessButton = dynamic(
  () => import("@/components/motion-components/buttons/GetAccessButton").then((m) => m.GetAccessButton),
  { loading: SkeletonLoader }
);

export const MailButton = dynamic(
  () => import("@/components/motion-components/buttons/MailButton").then((m) => m.MailButton),
  { loading: SkeletonLoader }
);

export const TechnologyButton = dynamic(
  () => import("@/components/motion-components/buttons/TechnologyButton").then((m) => m.TechnologyButton),
  { loading: SkeletonLoader }
);

export const DownloadButton = dynamic(
  () => import("@/components/motion-components/buttons/DownloadButton").then((m) => m.DownloadButton),
  { loading: SkeletonLoader }
);

export const TabsButton = dynamic(
  () => import("@/components/motion-components/buttons/TabsButton").then((m) => m.TabsButton),
  { loading: SkeletonLoader }
);

export const ServicesIndicatorButton = dynamic(
  () => import("@/components/motion-components/buttons/ServicesIndicatorButton").then((m) => m.ServicesIndicatorButton),
  { loading: SkeletonLoader }
);

export const AiReasoningDrawer = dynamic(
  () => import("@/components/motion-components/AiReasoningDrawer").then((m) => m.AiReasoningDrawer),
  { loading: SkeletonLoader }
);

export const ImageCompare = dynamic(
  () => import("@/components/motion-components/ImageCompare").then((m) => m.ImageCompare),
  { loading: SkeletonLoader }
);

export const SlideToConfirm = dynamic(
  () => import("@/components/motion-components/buttons/SlideToConfirm").then((m) => m.SlideToConfirm),
  { loading: SkeletonLoader }
);

export const StepProgressPlayer = dynamic(
  () => import("@/components/motion-components/buttons/StepProgressPlayer").then((m) => m.StepProgressPlayer),
  { loading: SkeletonLoader }
);

export const CardSwap = dynamic(
  () => import("@/components/motion-components/cards/CardSwap").then((m) => m.CardSwap),
  { loading: SkeletonLoader }
);

export const AspectRatio = dynamic(
  () => import("@/components/motion-components/cards/AspectRatio").then((m) => m.AspectRatio),
  { loading: SkeletonLoader }
);

export const CurvedCarousel = dynamic(
  () => import("@/components/motion-components/cards/CurvedCarousel").then((m) => m.CurvedCarousel),
  { loading: SkeletonLoader }
);

export const LiquidNavMenu = dynamic(
  () => import("@/components/motion-components/buttons/LiquidNavMenu").then((m) => m.LiquidNavMenu),
  { loading: SkeletonLoader }
);

export const GooeyNav = dynamic(
  () => import("@/components/motion-components/buttons/GooeyNav").then((m) => m.GooeyNav),
  { loading: SkeletonLoader }
);

export const PluginsMenu = dynamic(
  () => import("@/components/motion-components/buttons/PluginsMenu").then((m) => m.PluginsMenu),
  { loading: SkeletonLoader }
);


// ─── AI Chat Kit ────────────────────────────────────────────────────────────

export const AiChatMessage = dynamic(
  () => import("@/components/motion-components/ai/AiChatMessage").then((m) => m.AiChatMessage),
  { loading: SkeletonLoader }
);

export const AiTypingIndicator = dynamic(
  () => import("@/components/motion-components/ai/AiTypingIndicator").then((m) => m.AiTypingIndicator),
  { loading: SkeletonLoader }
);

export const AiModelPicker = dynamic(
  () => import("@/components/motion-components/ai/AiModelPicker").then((m) => m.AiModelPicker),
  { loading: SkeletonLoader }
);

export const AiSourceCitations = dynamic(
  () => import("@/components/motion-components/ai/AiSourceCitations").then((m) => m.AiSourceCitations),
  { loading: SkeletonLoader }
);

export const AiFollowUpQuestions = dynamic(
  () => import("@/components/motion-components/ai/AiFollowUpQuestions").then((m) => m.AiFollowUpQuestions),
  { loading: SkeletonLoader }
);

export const AiChatSidebar = dynamic(
  () => import("@/components/motion-components/ai/AiChatSidebar").then((m) => m.AiChatSidebar),
  { loading: SkeletonLoader }
);

export const AiPromptSuggestions = dynamic(
  () => import("@/components/motion-components/ai/AiPromptSuggestions").then((m) => m.AiPromptSuggestions),
  { loading: SkeletonLoader }
);

export const AiCodeBlock = dynamic(
  () => import("@/components/motion-components/ai/AiCodeBlock").then((m) => m.AiCodeBlock),
  { loading: SkeletonLoader }
);

export const AiToolCallCard = dynamic(
  () => import("@/components/motion-components/ai/AiToolCallCard").then((m) => m.AiToolCallCard),
  { loading: SkeletonLoader }
);

export const AiVoiceOrb = dynamic(
  () => import("@/components/motion-components/ai/AiVoiceOrb").then((m) => m.AiVoiceOrb),
  { loading: SkeletonLoader }
);

export const ShapeShifterCharacter = dynamic(
  () => import("@/components/motion-components/ShapeShifterCharacter").then((m) => m.ShapeShifterCharacter),
  { loading: SkeletonLoader }
);

export const SalesTargetChart = dynamic(
  () => import("@/components/motion-components/cards/SalesTargetChart").then((m) => m.SalesTargetChart),
  { loading: SkeletonLoader }
);

const MorphingShareInvite = dynamic(
  () => import("@/components/motion-components/cards/MorphingShareInvite").then((module) => module.MorphingShareInvite),
  { loading: SkeletonLoader },
);

export const componentRegistry: Record<string, ComponentRegistryEntry> = {
  "morphing-share-invite": {
    registryId: "morphing-share-invite",
    name: "Morphing Share Invite",
    category: "Cards",
    component: MorphingShareInvite,
    snippets: { html: "", css: "" },
  },
  "plugins-menu": {
    registryId: "plugins-menu",
    name: "Plugins Menu",
    category: "Buttons",
    component: PluginsMenu,
    schema_definition: [
      {
        variable: "corner",
        label: "Corner Radius",
        type: "number",
        defaultValue: "16",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "ai-composer": {
    registryId: "ai-composer",
    name: "AI Composer",
    category: "Inputs",
    component: AIComposer,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "aspect-ratio": {
    registryId: "aspect-ratio",
    name: "Aspect Ratio",
    category: "Cards",
    component: AspectRatio,
    schema_definition: [
      {
        variable: "corner",
        label: "Corner Radius",
        type: "number",
        defaultValue: "20",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "curved-carousel": {
    registryId: "curved-carousel",
    name: "Curved Carousel",
    category: "Cards",
    component: CurvedCarousel,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "range-tab-slider": {
    registryId: "range-tab-slider",
    name: "Range Tab Slider",
    category: "Inputs",
    component: RangeTabSlider,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "gooey-nav": {
    registryId: "gooey-nav",
    name: "Gooey Nav",
    category: "Tabs",
    component: GooeyNav,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "sidebar": {
    registryId: "sidebar",
    name: "Sidebar",
    category: "Buttons",
    component: LiquidNavMenu,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "card-swap": {
    registryId: "card-swap",
    name: "Card Swap",
    category: "Cards",
    component: CardSwap,
    schema_definition: [
      {
        variable: "auto",
        label: "Auto Swap",
        type: "boolean",
        defaultValue: "false",
      },
      {
        variable: "every",
        label: "Interval (seconds)",
        type: "number",
        defaultValue: "4",
      },
    ],
    controls: [
      {
        name: "auto",
        label: "Auto Swap",
        type: "boolean",
        defaultValue: false,
        description: "Automatically cycles the front card to the back on an interval when pointer is away.",
      },
    ],
    docs: {
      overview: "A 3D stacked deck of photo cards arranged in perspective depth. Pressing, dragging, or flinging the front card sends it directly behind the stack while the remaining cards smoothly step forward.",
      useCases: [
        "Interactive photo galleries and media showcases",
        "Featured collection decks on landing pages",
        "Tactile story or highlight previews",
      ],
      dependencies: [],
      setupInstructions: "No third-party dependencies required beyond React. Copy CardSwap.tsx and the .csw styles from globals.css.",
      usageExample: `<CardSwap auto={false} every={4} />`,
      supportedProps: [
        {
          prop: "auto",
          type: "boolean",
          defaultVal: "false",
          description: "Automatically cycles cards every few seconds, pausing while hovered or dragged.",
        },
        {
          prop: "every",
          type: "number",
          defaultVal: "4",
          description: "Seconds between automatic card swaps when auto is enabled (minimum 1.5s).",
        },
      ],
      accessibilityNotes: "Supports direct pointer press, drag with rubber-banding, and velocity-based fling gestures.",
      relatedComponents: [
        { slug: "image-compare", name: "Image Compare" },
        { slug: "pdf-action-card", name: "PDF Action Card" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "step-progress-player": {
    registryId: "step-progress-player",
    name: "Step Progress Player",
    category: "Buttons",
    component: StepProgressPlayer,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "slide-to-confirm": {
    registryId: "slide-to-confirm",
    name: "Slide to Confirm",
    category: "Buttons",
    component: SlideToConfirm,
    schema_definition: [
      {
        variable: "label",
        label: "Track Label",
        type: "text",
        defaultValue: "Slide to confirm",
      },
      {
        variable: "confirmedLabel",
        label: "Confirmed Label",
        type: "text",
        defaultValue: "Confirm",
      },
      {
        variable: "disabled",
        label: "Disabled",
        type: "boolean",
        defaultValue: "false",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "image-compare": {
    registryId: "image-compare",
    name: "Image Compare",
    category: "Cards",
    component: ImageCompare,
    schema_definition: [
      {
        variable: "labels",
        label: "Show Labels",
        type: "boolean",
        defaultValue: "true",
      },
      {
        variable: "beforeLabel",
        label: "Left Label",
        type: "text",
        defaultValue: "Low resolution",
      },
      {
        variable: "afterLabel",
        label: "Right Label",
        type: "text",
        defaultValue: "High resolution",
      },
      {
        variable: "corner",
        label: "Corner Radius",
        type: "number",
        defaultValue: "20",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "ai-reasoning-drawer": {
    registryId: "ai-reasoning-drawer",
    name: "AI Reasoning Drawer",
    category: "Inputs",
    component: AiReasoningDrawer,
    schema_definition: [
      {
        variable: "defaultOpen",
        label: "Default Open",
        type: "boolean",
        defaultValue: "false",
      },
      {
        variable: "label",
        label: "Thinking Label",
        type: "text",
        defaultValue: "Thinking…",
      },
      {
        variable: "doneLabel",
        label: "Done Label",
        type: "text",
        defaultValue: "Thought for 8s",
      },
      {
        variable: "autoPlay",
        label: "Auto Play",
        type: "boolean",
        defaultValue: "true",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "ai-reasoning": {
    registryId: "ai-reasoning",
    name: "AI Reasoning Drawer",
    category: "Inputs",
    component: AiReasoningDrawer,
    schema_definition: [
      {
        variable: "defaultOpen",
        label: "Default Open",
        type: "boolean",
        defaultValue: "false",
      },
      {
        variable: "label",
        label: "Thinking Label",
        type: "text",
        defaultValue: "Thinking…",
      },
      {
        variable: "doneLabel",
        label: "Done Label",
        type: "text",
        defaultValue: "Thought for 8s",
      },
      {
        variable: "autoPlay",
        label: "Auto Play",
        type: "boolean",
        defaultValue: "true",
      },
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
  "smooth-time-picker": {
    registryId: "smooth-time-picker",
    name: "Input / Time picker",
    category: "Inputs",
    component: SmoothTimePicker,
    sourceRevision: "1.0.0",
    controls: smoothTimePickerControls,
    docs: smoothTimePickerDocs,
    seo: smoothTimePickerSeo,
    schema_definition: [
      {
        id: "placeholder",
        variable: "placeholder",
        label: "Placeholder",
        type: "text",
        defaultValue: "HH-MM",
      },
      {
        id: "disabled",
        variable: "disabled",
        label: "Disabled State",
        type: "boolean",
        defaultValue: "false",
      },
    ],
    snippets: {
      html: `<div class="smooth-time-picker"></div>`,
      css: `.smooth-time-picker { /* Tailwind styled component */ }`,
      react: `// Source code is retrieved securely via /api/components/smooth-time-picker/source upon sign-in.`,
    },
  },

  "smooth-card-input": {
    registryId: "smooth-card-input",
    name: "Input / Card number",
    category: "Inputs",
    component: SmoothCardInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-copy-input": {
    registryId: "smooth-copy-input",
    name: "Input / Copy input",
    category: "Inputs",
    component: SmoothCopyInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-tag-input": {
    registryId: "smooth-tag-input",
    name: "Input / Tag input",
    category: "Inputs",
    component: SmoothTagInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-date-picker": {
    registryId: "smooth-date-picker",
    name: "Input / Date picker",
    category: "Inputs",
    component: SmoothDatePicker,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-otp-input": {
    registryId: "smooth-otp-input",
    name: "Smooth OTP Input",
    category: "Inputs",
    component: SmoothOtpInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-password-input": {
    registryId: "smooth-password-input",
    name: "Smooth Password Input",
    category: "Inputs",
    component: SmoothPasswordInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "product-type-dropdown": {
    registryId: "product-type-dropdown",
    name: "Product Type Dropdown",
    category: "Inputs",
    component: ProductTypeDropdown,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-phone-input": {
    registryId: "smooth-phone-input",
    name: "Smooth Phone Number Input",
    category: "Inputs",
    component: SmoothPhoneInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-email-input": {
    registryId: "smooth-email-input",
    name: "Smooth Email Input",
    category: "Inputs",
    component: SmoothEmailInput,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "pdf-action-card": {
    registryId: "pdf-action-card",
    name: "PDF Action Card",
    category: "Cards",
    component: PdfActionCard,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "smooth-input": {
    registryId: "smooth-input",
    name: "Smooth Input",
    category: "Inputs",
    component: SmoothInput,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-search-toggle": {
    registryId: "ai-search-toggle",
    name: "AI Search Toggle",
    category: "Inputs",
    component: AiSearchToggle,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "live-session-invite": {
    registryId: "live-session-invite",
    name: "Live Session Invite",
    category: "Widgets",
    component: LiveSessionInvite,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "live-session": {
    registryId: "live-session",
    name: "Live Session",
    category: "Widgets",
    component: LiveSession,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "view-more-eye-button": {
    registryId: "view-more-eye-button",
    name: "View More Eye Button",
    category: "Buttons",
    component: ViewMoreEyeButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "neo-delete-button": {
    registryId: "neo-delete-button",
    name: "Neo Delete Button",
    category: "Buttons",
    component: NeoDeleteButtonShowcase,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "expandable-search": {
    registryId: "expandable-search",
    name: "Expandable Search",
    category: "Inputs",
    component: ExpandableSearch,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "swipe-arrow-button": {
    registryId: "swipe-arrow-button",
    name: "Swipe Arrow Button",
    category: "Buttons",
    component: SwipeArrowButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "motion-toggle": {
    registryId: "motion-toggle",
    name: "Motion Toggle",
    category: "Buttons",
    component: MotionToggle,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "four-item-tabs": {
    registryId: "four-item-tabs",
    name: "Four Item Tabs",
    category: "Buttons",
    component: FourItemTabs,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "search-suggestions": {
    registryId: "search-suggestions",
    name: "Search Suggestions",
    category: "Sections",
    component: SearchSuggestions,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "stepper-button": {
    registryId: "stepper-button",
    name: "Stepper Button",
    category: "Buttons",
    component: StepperButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "text-swipe-button": {
    registryId: "text-swipe-button",
    name: "Text Swipe Button",
    category: "Buttons",
    component: TextSwipeButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "run-button": {
    registryId: "run-button",
    name: "Run Button",
    category: "Buttons",
    component: RunButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "send-button": {
    registryId: "send-button",
    name: "Send Button",
    category: "Buttons",
    component: SendButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "bookmark-button": {
    registryId: "bookmark-button",
    name: "Bookmark Button",
    category: "Buttons",
    component: BookmarkButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "bubble-arrow-button": {
    registryId: "bubble-arrow-button",
    name: "Bubble Arrow Button",
    category: "Buttons",
    component: BubbleArrowButton,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "interactive-face": {
    registryId: "interactive-face",
    name: "Interactive Character Face",
    category: "Complex",
    component: InteractiveFace,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "image-generation-preview": {
    registryId: "image-generation-preview",
    name: "Image Generation Process",
    category: "Complex",
    component: ImageGeneration,
    schema_definition: [],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "continue-button": {
    registryId: "continue-button",
    name: "Continue Button",
    category: "Buttons",
    component: ContinueButton,
    schema_definition: [
      { id: "bg", label: "Background", type: "Color Picker", defaultValue: "#16A34A", variable: "--button-bg" },
      { id: "border", label: "Border Hover", type: "Color Picker", defaultValue: "#00963d", variable: "--button-border" },
      { id: "text", label: "Text", type: "Color Picker", defaultValue: "#ffffff", variable: "--button-text" },
      { id: "textHover", label: "Text Hover", type: "Color Picker", defaultValue: "#00963d", variable: "--button-text-hover" },
      { id: "sparkle", label: "Sparkle", type: "Color Picker", defaultValue: "#FFD700", variable: "--sparkle-color" }
    ],
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "generate-button": {
    registryId: "generate-button",
    name: "Generate Button",
    category: "Buttons",
    component: GenerateButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "accept-button": {
    registryId: "accept-button",
    name: "Accept Button",
    category: "Buttons",
    component: AcceptButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "get-access-button": {
    registryId: "get-access-button",
    name: "Get Access Button",
    category: "Buttons",
    component: GetAccessButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "mail-button": {
    registryId: "mail-button",
    name: "Mail Button",
    category: "Buttons",
    component: MailButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "delete-button": {
    registryId: "delete-button",
    name: "Brutalist Delete Button",
    category: "Buttons",
    component: TechnologyButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "download-button": {
    registryId: "download-button",
    name: "Download Button",
    category: "Buttons",
    component: DownloadButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "tabs-button": {
    registryId: "tabs-button",
    name: "Tabs Button",
    category: "Buttons",
    component: TabsButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "services-indicator-button": {
    registryId: "services-indicator-button",
    name: "Services Indicator Button",
    category: "Buttons",
    component: ServicesIndicatorButton,
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  // ─── AI Chat Kit ──────────────────────────────────────────────────────────

  "ai-chat-message": {
    registryId: "ai-chat-message",
    name: "AI Chat Message",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Chat Message \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "A full chat turn: user bubble plus an assistant reply that streams in word-by-word with a soft blur reveal, then copy, retry, read-aloud and feedback actions.",
    },
    component: AiChatMessage,
    schema_definition: [],
    controls: [
      { name: "question", label: "User Question", type: "text", defaultValue: "What makes a micro-interaction feel expensive?", description: "Prompt shown in the user bubble." },
      { name: "model", label: "Model Label", type: "text", defaultValue: "Claude Opus", description: "Name shown beside the assistant avatar." },
      { name: "autoPlay", label: "Stream Answer", type: "boolean", defaultValue: true, description: "Streams the answer word-by-word on mount." },
      { name: "showActions", label: "Show Actions", type: "boolean", defaultValue: true, description: "Reveals copy / retry / read aloud / feedback once streaming finishes." },
    ],
    docs: {
      overview: "A complete chat exchange in one component. The user prompt sits in a right-aligned bubble; the assistant answer streams in word-by-word with a blur-to-sharp reveal and a blinking caret. When the stream settles, an action row rises into place: copy morphs into a check, retry spins and replays the stream, read aloud uses the browser speech engine, and the thumbs pair pops on select.",
      useCases: [
        "ChatGPT / Claude style conversation views",
        "Support assistants and in-product copilots",
        "Demos of streamed LLM output",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiChatMessage.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiChatMessage\n  question=\"What makes a micro-interaction feel expensive?\"\n  answer=\"Restraint, mostly…\"\n  model=\"Claude Opus\"\n  onFeedback={(vote) => console.log(vote)}\n/>",
      supportedProps: [
        { prop: "question", type: "string", defaultVal: "\"What makes…\"", description: "User prompt shown in the top bubble." },
        { prop: "answer", type: "string", defaultVal: "\"Restraint, mostly…\"", description: "Assistant reply that streams in." },
        { prop: "model", type: "string", defaultVal: "\"Claude Opus\"", description: "Label beside the assistant avatar." },
        { prop: "autoPlay", type: "boolean", defaultVal: "true", description: "Stream the answer on mount." },
        { prop: "wordDelay", type: "number", defaultVal: "55", description: "Milliseconds between streamed words." },
        { prop: "showActions", type: "boolean", defaultVal: "true", description: "Show the action row after streaming." },
        { prop: "onCopy", type: "(answer: string) => void", defaultVal: "—", description: "Called when the answer is copied." },
        { prop: "onRetry", type: "() => void", defaultVal: "—", description: "Called when retry is pressed." },
        { prop: "onFeedback", type: "(vote: \"up\" | \"down\" | null) => void", defaultVal: "—", description: "Called when feedback changes." },
      ],
      accessibilityNotes: "Action buttons have accessible names and aria-pressed states. Streaming respects prefers-reduced-motion by rendering the full answer immediately.",
      relatedComponents: [
        { slug: "ai-typing-indicator", name: "AI Typing Indicator" },
        { slug: "ai-composer", name: "AI Composer" },
        { slug: "ai-reasoning-drawer", name: "AI Reasoning Drawer" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-typing-indicator": {
    registryId: "ai-typing-indicator",
    name: "AI Typing Indicator",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Typing Indicator \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "The assistant-is-working state in three styles \u2014 bouncing dots, shimmer sweep, or orbiting spark \u2014 with status copy that cycles thinking \u2192 searching \u2192 writing.",
    },
    component: AiTypingIndicator,
    schema_definition: [],
    controls: [
      { name: "variant", label: "Style", type: "enum", defaultValue: "shimmer", options: ["shimmer", "dots", "orbit"], description: "Visual style of the working state." },
      { name: "cycle", label: "Cycle Labels", type: "boolean", defaultValue: true, description: "Rotate through the status labels." },
      { name: "showAvatar", label: "Show Avatar", type: "boolean", defaultValue: true, description: "Show the assistant avatar on the left." },
    ],
    docs: {
      overview: "A compact status pill for the moment between sending and the first token. Choose bouncing dots, a shimmer sweep across the label, or a small orbiting spark. Status copy cycles through the stages a modern assistant goes through with a blur cross-fade, and an elapsed timer makes long waits feel accounted for.",
      useCases: [
        "Waiting state before the first streamed token",
        "Agent / tool progress hints",
        "Voice or upload processing states",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiTypingIndicator.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiTypingIndicator variant=\"shimmer\" labels={[\"Thinking\", \"Searching\", \"Writing\"]} />",
      supportedProps: [
        { prop: "variant", type: "\"dots\" | \"shimmer\" | \"orbit\"", defaultVal: "\"shimmer\"", description: "Visual style." },
        { prop: "labels", type: "string[]", defaultVal: "4 stages", description: "Status lines cycled while working." },
        { prop: "cycle", type: "boolean", defaultVal: "true", description: "Cycle through labels automatically." },
        { prop: "interval", type: "number", defaultVal: "2200", description: "Milliseconds per label." },
        { prop: "showAvatar", type: "boolean", defaultVal: "true", description: "Show the assistant avatar." },
      ],
      accessibilityNotes: "Rendered with role=\"status\" and aria-live=\"polite\" so label changes are announced without interrupting.",
      relatedComponents: [
        { slug: "ai-chat-message", name: "AI Chat Message" },
        { slug: "ai-tool-call-card", name: "AI Tool Call Card" },
        { slug: "ai-reasoning-drawer", name: "AI Reasoning Drawer" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-model-picker": {
    registryId: "ai-model-picker",
    name: "AI Model Picker",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Model Picker \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "A chat model switcher: popover scales out of its trigger, a highlight pill glides between models, the active model draws a check, plus an extended-thinking switch.",
    },
    component: AiModelPicker,
    schema_definition: [],
    controls: [
      { name: "defaultOpen", label: "Open on Mount", type: "boolean", defaultValue: false, description: "Show the popover open (useful for previews)." },
      { name: "showThinkingToggle", label: "Thinking Switch", type: "boolean", defaultValue: true, description: "Show the extended thinking switch under the list." },
    ],
    docs: {
      overview: "The model switcher found at the top of ChatGPT and Claude. A quiet trigger opens a popover that scales and un-blurs out of its anchor. One highlight pill glides between rows on hover or arrow keys, the selected model carries a check that pops in, badges mark Pro and New models, and an extended-thinking switch sits under the list.",
      useCases: [
        "Model selection in chat headers",
        "Choosing quality / speed tiers",
        "Any compact option picker with descriptions",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiModelPicker.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiModelPicker\n  defaultModel=\"sonnet\"\n  onChange={(model) => setModel(model.id)}\n  onThinkingChange={setThinking}\n/>",
      supportedProps: [
        { prop: "models", type: "AiModelOption[]", defaultVal: "Opus / Sonnet / Haiku / Writer", description: "Models listed in the popover." },
        { prop: "defaultModel", type: "string", defaultVal: "first model", description: "Initially selected model id." },
        { prop: "defaultOpen", type: "boolean", defaultVal: "false", description: "Open the popover on mount." },
        { prop: "showThinkingToggle", type: "boolean", defaultVal: "true", description: "Show the extended thinking switch." },
        { prop: "onChange", type: "(model: AiModelOption) => void", defaultVal: "—", description: "Called when a model is picked." },
        { prop: "onThinkingChange", type: "(enabled: boolean) => void", defaultVal: "—", description: "Called when the switch flips." },
      ],
      accessibilityNotes: "Trigger exposes aria-haspopup / aria-expanded; the list is a listbox with aria-activedescendant. Arrow keys move, Enter selects, Escape closes and returns focus. The thinking control is a role=\"switch\".",
      relatedComponents: [
        { slug: "ai-composer", name: "AI Composer" },
        { slug: "ai-chat-sidebar", name: "AI Chat Sidebar" },
        { slug: "product-type-dropdown", name: "Product Type Dropdown" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-source-citations": {
    registryId: "ai-source-citations",
    name: "AI Source Citations",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Source Citations \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "Perplexity-style sources: favicon stack, source cards and inline numbered citations linked both ways on hover, with a +N more tile that expands into a grid.",
    },
    component: AiSourceCitations,
    schema_definition: [],
    controls: [
      { name: "showAnswer", label: "Show Answer", type: "boolean", defaultValue: true, description: "Show the answer paragraph with inline citations." },
      { name: "defaultExpanded", label: "Expanded", type: "boolean", defaultValue: false, description: "Start with every source visible." },
    ],
    docs: {
      overview: "Answer-engine sources in the style of Perplexity. A stacked favicon summary heads a row of source cards, and the answer below carries inline numbered citations. Hovering a citation lifts its card; hovering a card lights up its citations. The +N more tile expands the row into a full grid with a staggered, layout-animated reveal.",
      useCases: [
        "Search and answer engines",
        "RAG / grounded chat answers",
        "Research assistants that show provenance",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiSourceCitations.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiSourceCitations\n  sources={[{ title: \"Easing curves explained\", domain: \"easings.net\" }]}\n  answer={[{ text: \"Use springs for UI motion.\", cite: [1] }]}\n/>",
      supportedProps: [
        { prop: "sources", type: "AiSource[]", defaultVal: "6 sample sources", description: "Sources shown as cards." },
        { prop: "answer", type: "AiAnswerSegment[]", defaultVal: "sample answer", description: "Answer text with cite numbers per segment." },
        { prop: "visibleCount", type: "number", defaultVal: "3", description: "Cards shown before the +N tile." },
        { prop: "showAnswer", type: "boolean", defaultVal: "true", description: "Render the answer paragraph." },
        { prop: "defaultExpanded", type: "boolean", defaultVal: "false", description: "Start expanded." },
        { prop: "onSourceClick", type: "(source, index) => void", defaultVal: "—", description: "Called when a card or citation is clicked." },
      ],
      accessibilityNotes: "Citations are buttons labelled with their source title; cards are links with visible focus rings. Hover linkage is mirrored on keyboard focus.",
      relatedComponents: [
        { slug: "ai-follow-up-questions", name: "AI Follow-up Questions" },
        { slug: "ai-tool-call-card", name: "AI Tool Call Card" },
        { slug: "ai-search-toggle", name: "AI Search Toggle" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-follow-up-questions": {
    registryId: "ai-follow-up-questions",
    name: "AI Follow-up Questions",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Follow-up Questions \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "A Related list under an answer: rows cascade in, nudge and swap plus for arrow on hover, and a picked question spins then confirms with a check.",
    },
    component: AiFollowUpQuestions,
    schema_definition: [],
    controls: [
      { name: "title", label: "Heading", type: "text", defaultValue: "Related", description: "Heading above the list." },
    ],
    docs: {
      overview: "The Related questions block that closes an answer. Rows cascade in on mount; on hover a row tints, the question nudges right and the plus rotates into an arrow. Picking a question dims its siblings, swaps the icon for a spinner while it is asked, then confirms with a check before the list settles back.",
      useCases: [
        "Suggested follow-ups after an AI answer",
        "Help-centre related articles",
        "Onboarding next-step prompts",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiFollowUpQuestions.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiFollowUpQuestions onSelect={(q) => send(q)} />",
      supportedProps: [
        { prop: "questions", type: "string[]", defaultVal: "4 sample questions", description: "Questions listed." },
        { prop: "title", type: "string", defaultVal: "\"Related\"", description: "Heading above the list." },
        { prop: "onSelect", type: "(question: string, index: number) => void", defaultVal: "—", description: "Called when a question is picked." },
      ],
      accessibilityNotes: "Each row is a native button; hover affordances also apply on keyboard focus.",
      relatedComponents: [
        { slug: "ai-source-citations", name: "AI Source Citations" },
        { slug: "ai-prompt-suggestions", name: "AI Prompt Suggestions" },
        { slug: "ai-chat-message", name: "AI Chat Message" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-chat-sidebar": {
    registryId: "ai-chat-sidebar",
    name: "AI Chat Sidebar",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Chat Sidebar \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "Conversation history for a chat app: date-grouped threads, a gliding active pill, live search, hover pin/delete, New chat that slides in, and a collapse-to-rail control.",
    },
    component: AiChatSidebar,
    schema_definition: [],
    controls: [
      { name: "defaultCollapsed", label: "Collapsed", type: "boolean", defaultValue: false, description: "Start folded to the icon rail." },
      { name: "appName", label: "App Name", type: "text", defaultValue: "Assistant", description: "Name shown in the header." },
      { name: "userName", label: "User Name", type: "text", defaultValue: "Sahil P.", description: "Name shown in the account footer." },
      { name: "plan", label: "Plan Badge", type: "text", defaultValue: "Pro", description: "Plan label in the footer." },
    ],
    docs: {
      overview: "The history panel of a ChatGPT- or Claude-style app. Threads are grouped by date with a single active pill that glides between rows. Search filters with layout animation, hover reveals pin and delete (pinning lifts a thread into its own group), New chat slides a fresh thread in at the top, and the collapse control folds the panel down to an icon rail.",
      useCases: [
        "Chat app history navigation",
        "Document or project switchers",
        "Any grouped list with quick actions",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiChatSidebar.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiChatSidebar\n  threads={threads}\n  onSelect={(t) => router.push(`/c/${t.id}`)}\n  onNewChat={createThread}\n/>",
      supportedProps: [
        { prop: "threads", type: "AiThread[]", defaultVal: "7 sample threads", description: "Threads with id, title, group and pinned." },
        { prop: "defaultActiveId", type: "string", defaultVal: "second thread", description: "Initially active thread id." },
        { prop: "defaultCollapsed", type: "boolean", defaultVal: "false", description: "Start folded to the icon rail." },
        { prop: "appName", type: "string", defaultVal: "\"Assistant\"", description: "Header label." },
        { prop: "userName", type: "string", defaultVal: "\"Sahil P.\"", description: "Footer account name." },
        { prop: "plan", type: "string", defaultVal: "\"Pro\"", description: "Footer plan badge." },
        { prop: "onSelect", type: "(thread: AiThread) => void", defaultVal: "—", description: "Called when a thread is selected." },
        { prop: "onNewChat", type: "() => void", defaultVal: "—", description: "Called when New chat is pressed." },
      ],
      accessibilityNotes: "Rendered as an aside with a labelled nav; the active thread has aria-current. Pin and delete buttons are labelled and appear on focus as well as hover.",
      relatedComponents: [
        { slug: "sidebar", name: "Sidebar" },
        { slug: "ai-model-picker", name: "AI Model Picker" },
        { slug: "ai-prompt-suggestions", name: "AI Prompt Suggestions" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-prompt-suggestions": {
    registryId: "ai-prompt-suggestions",
    name: "AI Prompt Suggestions",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Prompt Suggestions \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "Topic chips with a sliding pill and starter cards that lift, tilt and swap with a staggered cross-fade for new chat empty states.",
    },
    component: AiPromptSuggestions,
    schema_definition: [],
    controls: [
      { name: "defaultTopic", label: "Topic", type: "enum", defaultValue: "write", options: ["write", "learn", "code", "plan"], description: "Topic selected on mount." },
    ],
    docs: {
      overview: "An interactive starter prompt picker for empty chat states. A segmented row of topics has a pill that slides to the active one, and a grid of starter cards swaps with a staggered cross-fade when the topic changes. Cards lift on hover, their icon tile tilts and an arrow slides in from the corner.",
      useCases: [
        "New chat / empty conversation screens",
        "Onboarding prompts for AI features",
        "Template pickers",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiPromptSuggestions.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiPromptSuggestions onSelect={(prompt) => setDraft(prompt)} />",
      supportedProps: [
        { prop: "defaultTopic", type: "\"write\" | \"learn\" | \"code\" | \"plan\"", defaultVal: "\"write\"", description: "Topic selected on mount." },
        { prop: "onSelect", type: "(prompt: string, topic) => void", defaultVal: "—", description: "Called when a card is picked." },
      ],
      accessibilityNotes: "Topics are a tablist with aria-selected; cards are buttons whose hover state also applies on focus.",
      relatedComponents: [
        { slug: "ai-composer", name: "AI Composer" },
        { slug: "ai-follow-up-questions", name: "AI Follow-up Questions" },
        { slug: "ai-chat-sidebar", name: "AI Chat Sidebar" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-code-block": {
    registryId: "ai-code-block",
    name: "AI Code Block",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Code Block \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "How an assistant hands you code: file tabs with a sliding underline, copy that expands to Copied, soft wrap, line numbers, light highlighting and streamed-in lines.",
    },
    component: AiCodeBlock,
    schema_definition: [],
    controls: [
      { name: "animateIn", label: "Stream Lines", type: "boolean", defaultValue: true, description: "Write lines in on mount like a streamed reply." },
      { name: "defaultWrap", label: "Soft Wrap", type: "boolean", defaultValue: false, description: "Start with soft wrap enabled." },
    ],
    docs: {
      overview: "A code block built for AI answers. File tabs carry a sliding underline, the copy control expands its label to Copied with a check, soft wrap toggles in place, and a tiny dependency-free highlighter colours keywords, strings, comments, numbers and JSX tags. Lines write themselves in on mount, and long snippets fold behind a fading Show more.",
      useCases: [
        "Code answers in AI chat",
        "Docs and snippet showcases",
        "Multi-file examples",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiCodeBlock.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiCodeBlock\n  files={[{ name: \"index.ts\", language: \"TypeScript\", code: source }]}\n  onCopy={(code) => track(\"copy\")}\n/>",
      supportedProps: [
        { prop: "files", type: "AiCodeFile[]", defaultVal: "2 sample files", description: "Files shown as tabs." },
        { prop: "animateIn", type: "boolean", defaultVal: "true", description: "Stream lines in on mount." },
        { prop: "maxLines", type: "number", defaultVal: "14", description: "Lines shown before folding." },
        { prop: "defaultWrap", type: "boolean", defaultVal: "false", description: "Start with soft wrap on." },
        { prop: "onCopy", type: "(code: string, file) => void", defaultVal: "—", description: "Called when code is copied." },
      ],
      accessibilityNotes: "Tabs use role=\"tab\" / aria-selected, wrap is a toggle with aria-pressed, and the fold control exposes aria-expanded. Line numbers are aria-hidden.",
      relatedComponents: [
        { slug: "smooth-copy-input", name: "Smooth Copy Input" },
        { slug: "ai-chat-message", name: "AI Chat Message" },
        { slug: "ai-tool-call-card", name: "AI Tool Call Card" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-tool-call-card": {
    registryId: "ai-tool-call-card",
    name: "AI Tool Call Card",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Tool Call Card \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "An agent showing its work: steps move pending \u2192 running \u2192 done along a filling rail, search results pop in, the header shimmers then settles with replay.",
    },
    component: AiToolCallCard,
    schema_definition: [],
    controls: [
      { name: "runningLabel", label: "Running Label", type: "text", defaultValue: "Researching your question", description: "Header text while steps run." },
      { name: "autoPlay", label: "Auto Play", type: "boolean", defaultValue: true, description: "Run the steps on mount." },
      { name: "defaultOpen", label: "Open", type: "boolean", defaultValue: true, description: "Start with the steps visible." },
    ],
    docs: {
      overview: "Agent-mode progress for tool calls. Each step moves from pending to running (a spinning ring) to done (a check that pops in) while the rail between nodes fills like a progress bar. Search steps reveal their result chips one by one. The header shimmers while the agent works, then settles into a summary with a replay control, and the whole card folds to its header.",
      useCases: [
        "Agent / deep-research progress",
        "Tool and function call transparency",
        "Multi-step background jobs",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiToolCallCard.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiToolCallCard\n  steps={[{ kind: \"search\", title: \"Searched the web\", results: [\"web.dev\"] }]}\n  onComplete={() => setDone(true)}\n/>",
      supportedProps: [
        { prop: "steps", type: "AiToolStep[]", defaultVal: "4 sample steps", description: "Steps with kind, title, detail and results." },
        { prop: "runningLabel", type: "string", defaultVal: "\"Researching your question\"", description: "Header while running." },
        { prop: "autoPlay", type: "boolean", defaultVal: "true", description: "Run steps on mount." },
        { prop: "stepDuration", type: "number", defaultVal: "1300", description: "Milliseconds per step." },
        { prop: "defaultOpen", type: "boolean", defaultVal: "true", description: "Start expanded." },
        { prop: "onComplete", type: "() => void", defaultVal: "—", description: "Called when all steps finish." },
      ],
      accessibilityNotes: "The header is a disclosure button with aria-expanded / aria-controls; steps are an ordered list. Replay is labelled.",
      relatedComponents: [
        { slug: "ai-typing-indicator", name: "AI Typing Indicator" },
        { slug: "ai-reasoning-drawer", name: "AI Reasoning Drawer" },
        { slug: "ai-source-citations", name: "AI Source Citations" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "ai-voice-orb": {
    registryId: "ai-voice-orb",
    name: "AI Voice Orb",
    category: "AI Chat",
    seo: {
      seoTitle: "AI Voice Orb \u2014 Animated AI Chat Component | UX With Motion",
      metaDescription: "Voice mode centrepiece: a gradient blob that breathes when idle, swells with your voice while listening and pulses when speaking, with mute and end controls.",
    },
    component: AiVoiceOrb,
    schema_definition: [],
    controls: [
      { name: "defaultState", label: "State", type: "enum", defaultValue: "idle", options: ["idle", "listening", "speaking"], description: "Initial conversation state." },
      { name: "autoReply", label: "Auto Reply", type: "boolean", defaultValue: true, description: "Hand the turn to the assistant after you stop talking." },
    ],
    docs: {
      overview: "The centre of a voice conversation, in the spirit of ChatGPT and Claude voice mode. A soft gradient blob morphs and breathes when idle, swells with your voice while listening and pulses in phrases while the assistant speaks. Audio level drives motion values directly (no re-render per frame), from the real microphone when liveMicrophone is on or a gentle simulation otherwise. Tap the orb to talk; mute and end sit underneath.",
      useCases: [
        "Voice mode in AI assistants",
        "Audio recording / dictation states",
        "Ambient presence indicators",
      ],
      dependencies: [{ name: "framer-motion" }, { name: "lucide-react" }],
      setupInstructions: "Install framer-motion and lucide-react, then copy AiVoiceOrb.tsx into your components folder. Styling is plain Tailwind utility classes; no global CSS required.",
      usageExample: "<AiVoiceOrb liveMicrophone onStateChange={(s) => console.log(s)} onEnd={close} />",
      supportedProps: [
        { prop: "defaultState", type: "\"idle\" | \"listening\" | \"speaking\"", defaultVal: "\"idle\"", description: "Initial state." },
        { prop: "liveMicrophone", type: "boolean", defaultVal: "false", description: "Drive the orb from the real microphone (asks permission)." },
        { prop: "autoReply", type: "boolean", defaultVal: "true", description: "Switch to speaking after listening ends." },
        { prop: "onStateChange", type: "(state) => void", defaultVal: "—", description: "Called on state changes." },
        { prop: "onEnd", type: "() => void", defaultVal: "—", description: "Called when the call is ended." },
      ],
      accessibilityNotes: "The orb is a labelled button; state changes are announced through an aria-live region. Mute is a toggle with aria-pressed. Reduced motion scales the audio response down.",
      relatedComponents: [
        { slug: "ai-composer", name: "AI Composer" },
        { slug: "live-session", name: "Live Session" },
        { slug: "ai-typing-indicator", name: "AI Typing Indicator" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "shape-shifter-character": {
    registryId: "shape-shifter-character",
    name: "Shape Shifter Character",
    category: "Complex",
    seo: {
      seoTitle: "Shape Shifter Character \u2014 Cursor-Following 3D Character | UX With Motion",
      metaDescription: "A wireframe character that turns its head to follow your cursor in fake 3D and morphs between a rounded cube, a sphere and a triangle when clicked.",
    },
    component: ShapeShifterCharacter,
    schema_definition: [],
    controls: [
      { name: "defaultShape", label: "Shape", type: "enum", defaultValue: "cube", options: ["cube", "sphere", "triangle"], description: "Body to start with. Clicking moves on to the next one." },
      { name: "followCursor", label: "Follow Cursor", type: "boolean", defaultValue: true, description: "Turn the head toward the pointer anywhere on the page." },
      { name: "showGuides", label: "Show Guides", type: "boolean", defaultValue: true, description: "Dashed guide lines, eye anchor points and the face centre." },
    ],
    docs: {
      overview: "A small wireframe character drawn in fake 3D. Its body is a real convex solid (a rounded cube, a sphere or a rounded triangular prism), so when the head turns toward your cursor the outline, the dashed guides through the face and the hatched eyes all wrap and foreshorten like an object in space. Click it to morph to the next body: the shapes blend smoothly while the eyes squint shut and open on the new form, with a squash-and-stretch bounce. It blinks every few seconds. The Rounded edge setting sharpens the cube and triangle edges and squares off the eyes; the sphere has no edges, so it stays round.",
      useCases: [
        "Playful mascots for empty states and onboarding",
        "Hero or 404 illustrations that react to the visitor",
        "Showing off 3D-feeling motion without WebGL",
      ],
      dependencies: [],
      setupInstructions: "Copy ShapeShifterCharacter.tsx into your components folder. It only needs React and Tailwind utility classes: the geometry is plain math written to an SVG from a requestAnimationFrame loop that sleeps when nothing moves.",
      usageExample: "<ShapeShifterCharacter\n  defaultShape=\"cube\"\n  onShapeChange={(shape) => console.log(shape)}\n/>",
      supportedProps: [
        { prop: "defaultShape", type: "\"cube\" | \"sphere\" | \"triangle\"", defaultVal: "\"cube\"", description: "Body on first render. Each click moves on: cube, sphere, triangle." },
        { prop: "followCursor", type: "boolean", defaultVal: "true", description: "Turn the head toward the pointer anywhere on the page." },
        { prop: "showGuides", type: "boolean", defaultVal: "true", description: "Dashed guide lines, eye anchor points and the face centre." },
        { prop: "roundness", type: "number", defaultVal: "1", description: "Edge and eye-corner roundness from 0 (sharp) to 1. A parent's --uxm-radius-scale multiplies it, so the gallery's Rounded edge slider applies." },
        { prop: "onShapeChange", type: "(shape) => void", defaultVal: "\u2014", description: "Called after every change with the new shape." },
        { prop: "className", type: "string", defaultVal: "\u2014", description: "Classes for the outer wrapper." },
      ],
      accessibilityNotes: "The character is a native button, so Enter and Space change the shape too, and it shows a focus ring. Its label names the current shape and each change is announced through a polite live region. With reduced motion the head stays still, it does not blink or bounce, and shapes swap instantly.",
      relatedComponents: [
        { slug: "interactive-face", name: "Interactive Character Face" },
        { slug: "ai-voice-orb", name: "AI Voice Orb" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },

  "sales-target-chart": {
    registryId: "sales-target-chart",
    name: "Sales Target Chart",
    category: "Widgets",
    seo: {
      seoTitle: "Sales Target Chart — Animated 3D Bar Chart Card | UX With Motion",
      metaDescription: "A sales card with dashed fake-3D bars for targets that fill with a solid block for sales. Hover the bars to inspect each period and switch between day, month and year.",
    },
    component: SalesTargetChart,
    schema_definition: [],
    controls: [
      { name: "defaultRange", label: "Range", type: "enum", defaultValue: "year", options: ["day", "month", "year"], description: "Range shown first: hours of today, recent days, or months." },
      { name: "title", label: "Title", type: "text", defaultValue: "Average sales", placeholder: "Average sales", description: "Card heading." },
      { name: "color", label: "Sales Color", type: "text", defaultValue: "#447AF6", placeholder: "#447AF6", description: "Colour of the sales block. Its lighter top and darker side are mixed from it." },
    ],
    docs: {
      overview: "A sales-against-target card drawn as fake-3D bars. Each period's target is a dashed wireframe box, and the selected period fills with a solid block sized to its sales, so you can see at a glance how far it got. Hover or arrow through the bars to inspect any period: the block drains out of one box and pours into the next while the amount, the target, the sales and the percentage count to their new values. Switching between Day, Month and Year slides the toggle and springs every box to its new height.",
      useCases: [
        "Sales, revenue or quota dashboards",
        "Goal tracking widgets in admin panels",
        "Progress-against-plan cards in analytics reports",
      ],
      dependencies: [{ name: "framer-motion" }],
      setupInstructions: "Copy SalesTargetChart.tsx into your components folder. It needs React, framer-motion and Tailwind utility classes. Pass your own periods through the data prop, oldest first; the last period of a range is the one selected when that range opens.",
      usageExample: "<SalesTargetChart\n  title=\"Average sales\"\n  defaultRange=\"year\"\n  onPeriodChange={(period) => console.log(period.label, period.sales)}\n/>",
      supportedProps: [
        { prop: "title", type: "string", defaultVal: "\"Average sales\"", description: "Card heading." },
        { prop: "defaultRange", type: "\"day\" | \"month\" | \"year\"", defaultVal: "\"year\"", description: "Range selected on first render." },
        { prop: "data", type: "Record<SalesRange, SalesPeriod[]>", defaultVal: "Demo data", description: "Periods for each range as { label, target, sales }, oldest first." },
        { prop: "currency", type: "string", defaultVal: "\"USD\"", description: "ISO 4217 currency code used to format amounts." },
        { prop: "color", type: "string", defaultVal: "\"#447AF6\"", description: "Sales colour. The block's lighter top and darker side are mixed from it." },
        { prop: "onRangeChange", type: "(range) => void", defaultVal: "—", description: "Called when Day, Month or Year is picked." },
        { prop: "onPeriodChange", type: "(period, range) => void", defaultVal: "—", description: "Called when a bar is clicked or chosen with the arrow keys." },
        { prop: "className", type: "string", defaultVal: "—", description: "Classes for the card." },
      ],
      accessibilityNotes: "The range toggle and the bars are radio groups: Tab moves into each group and the arrow keys, Home and End move the selection. Every bar announces its label, sales, target and percentage. Amounts use tabular figures so they do not jitter while counting. With reduced motion the bars, the toggle and the numbers change instantly.",
      relatedComponents: [
        { slug: "range-tab-slider", name: "Range Tab Slider" },
        { slug: "four-item-tabs", name: "Four Item Tabs" },
      ],
    },
    snippets: {
      html: "",
      css: "",
      react: "",
    },
  },
};

const REGISTRY_ALIASES: Record<string, string> = {
  "liquid-nav-menu": "sidebar",
};

/**
 * Resolves a component registry entry by slug, normalizing whitespace/casing
 * and mapping retired slugs to their canonical replacement.
 */
export function getRegistryEntry(
  registryId?: string | null
): ComponentRegistryEntry | undefined {
  const normalized = registryId?.trim().toLowerCase();
  if (!normalized) return undefined;
  return (
    componentRegistry[normalized] ??
    componentRegistry[REGISTRY_ALIASES[normalized] ?? ""]
  );
}
