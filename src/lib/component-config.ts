// Configuration for NextUI components - defines available props and their options

export interface PropOption {
  value: string;
  label: string;
}

export interface PropConfig {
  type: 'select' | 'text' | 'checkbox' | 'color';
  label: string;
  options?: PropOption[];
  defaultValue?: unknown;
}

export interface ComponentConfig {
  displayName: string;
  props: Record<string, PropConfig>;
  contentFields?: Record<string, { label: string; multiline?: boolean }>;
  defaultSize: { width: number; height: number };
}

// Shared prop options
const variantOptions: PropOption[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'bordered', label: 'Bordered' },
  { value: 'light', label: 'Light' },
  { value: 'flat', label: 'Flat' },
  { value: 'faded', label: 'Faded' },
  { value: 'shadow', label: 'Shadow' },
  { value: 'ghost', label: 'Ghost' },
];

const colorOptions: PropOption[] = [
  { value: 'default', label: 'Default' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'danger', label: 'Danger' },
];

const sizeOptions: PropOption[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const radiusOptions: PropOption[] = [
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'full', label: 'Full' },
];

const shadowOptions: PropOption[] = [
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

// Component configurations
export const componentConfigs: Record<string, ComponentConfig> = {
  button: {
    displayName: 'Button',
    props: {
      variant: { type: 'select', label: 'Variant', options: variantOptions, defaultValue: 'solid' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isLoading: { type: 'checkbox', label: 'Loading', defaultValue: false },
    },
    contentFields: {
      text: { label: 'Button Text' },
    },
    defaultSize: { width: 120, height: 40 },
  },

  'button-group': {
    displayName: 'Button Group',
    props: {
      variant: { type: 'select', label: 'Variant', options: variantOptions, defaultValue: 'solid' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
    },
    defaultSize: { width: 240, height: 40 },
  },

  card: {
    displayName: 'Card',
    props: {
      shadow: { type: 'select', label: 'Shadow', options: shadowOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'lg' },
      isHoverable: { type: 'checkbox', label: 'Hoverable', defaultValue: false },
      isPressable: { type: 'checkbox', label: 'Pressable', defaultValue: false },
      isBlurred: { type: 'checkbox', label: 'Blurred', defaultValue: false },
    },
    contentFields: {
      header: { label: 'Header' },
      body: { label: 'Body', multiline: true },
      footer: { label: 'Footer' },
    },
    defaultSize: { width: 320, height: 200 },
  },

  input: {
    displayName: 'Input',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'flat', label: 'Flat' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'faded', label: 'Faded' },
        { value: 'underlined', label: 'Underlined' },
      ], defaultValue: 'flat' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isRequired: { type: 'checkbox', label: 'Required', defaultValue: false },
      isReadOnly: { type: 'checkbox', label: 'Read Only', defaultValue: false },
      isClearable: { type: 'checkbox', label: 'Clearable', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
      placeholder: { label: 'Placeholder' },
      description: { label: 'Description' },
      errorMessage: { label: 'Error Message' },
    },
    defaultSize: { width: 280, height: 56 },
  },

  textarea: {
    displayName: 'Textarea',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'flat', label: 'Flat' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'faded', label: 'Faded' },
        { value: 'underlined', label: 'Underlined' },
      ], defaultValue: 'flat' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isRequired: { type: 'checkbox', label: 'Required', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
      placeholder: { label: 'Placeholder' },
    },
    defaultSize: { width: 280, height: 100 },
  },

  select: {
    displayName: 'Select',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'flat', label: 'Flat' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'faded', label: 'Faded' },
        { value: 'underlined', label: 'Underlined' },
      ], defaultValue: 'flat' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isRequired: { type: 'checkbox', label: 'Required', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
      placeholder: { label: 'Placeholder' },
    },
    defaultSize: { width: 280, height: 56 },
  },

  checkbox: {
    displayName: 'Checkbox',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isSelected: { type: 'checkbox', label: 'Checked', defaultValue: true },
      lineThrough: { type: 'checkbox', label: 'Line Through', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
    },
    defaultSize: { width: 120, height: 24 },
  },

  'radio-group': {
    displayName: 'Radio Group',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      orientation: { type: 'select', label: 'Orientation', options: [
        { value: 'vertical', label: 'Vertical' },
        { value: 'horizontal', label: 'Horizontal' },
      ], defaultValue: 'vertical' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
    },
    defaultSize: { width: 200, height: 100 },
  },

  switch: {
    displayName: 'Switch',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isSelected: { type: 'checkbox', label: 'On', defaultValue: true },
    },
    contentFields: {
      label: { label: 'Label' },
    },
    defaultSize: { width: 52, height: 28 },
  },

  slider: {
    displayName: 'Slider',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      showSteps: { type: 'checkbox', label: 'Show Steps', defaultValue: false },
      showTooltip: { type: 'checkbox', label: 'Show Tooltip', defaultValue: false },
    },
    contentFields: {
      label: { label: 'Label' },
    },
    defaultSize: { width: 200, height: 40 },
  },

  avatar: {
    displayName: 'Avatar',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'full' },
      isBordered: { type: 'checkbox', label: 'Bordered', defaultValue: false },
    },
    contentFields: {
      name: { label: 'Name' },
      src: { label: 'Image URL' },
    },
    defaultSize: { width: 48, height: 48 },
  },

  chip: {
    displayName: 'Chip',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'solid', label: 'Solid' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'light', label: 'Light' },
        { value: 'flat', label: 'Flat' },
        { value: 'faded', label: 'Faded' },
        { value: 'shadow', label: 'Shadow' },
        { value: 'dot', label: 'Dot' },
      ], defaultValue: 'solid' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'full' },
    },
    contentFields: {
      text: { label: 'Text' },
    },
    defaultSize: { width: 80, height: 28 },
  },

  progress: {
    displayName: 'Progress',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'full' },
      isIndeterminate: { type: 'checkbox', label: 'Indeterminate', defaultValue: false },
      isStriped: { type: 'checkbox', label: 'Striped', defaultValue: false },
      showValueLabel: { type: 'checkbox', label: 'Show Value', defaultValue: true },
    },
    contentFields: {
      label: { label: 'Label' },
      value: { label: 'Value (0-100)' },
    },
    defaultSize: { width: 200, height: 24 },
  },

  skeleton: {
    displayName: 'Skeleton',
    props: {
      isLoaded: { type: 'checkbox', label: 'Loaded', defaultValue: false },
    },
    defaultSize: { width: 200, height: 100 },
  },

  divider: {
    displayName: 'Divider',
    props: {
      orientation: { type: 'select', label: 'Orientation', options: [
        { value: 'horizontal', label: 'Horizontal' },
        { value: 'vertical', label: 'Vertical' },
      ], defaultValue: 'horizontal' },
    },
    defaultSize: { width: 200, height: 2 },
  },

  spacer: {
    displayName: 'Spacer',
    props: {},
    defaultSize: { width: 16, height: 16 },
  },

  tabs: {
    displayName: 'Tabs',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'solid', label: 'Solid' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'light', label: 'Light' },
        { value: 'underlined', label: 'Underlined' },
      ], defaultValue: 'solid' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
    },
    defaultSize: { width: 400, height: 48 },
  },

  breadcrumbs: {
    displayName: 'Breadcrumbs',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'solid', label: 'Solid' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'light', label: 'Light' },
      ], defaultValue: 'light' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
    },
    defaultSize: { width: 300, height: 24 },
  },

  pagination: {
    displayName: 'Pagination',
    props: {
      variant: { type: 'select', label: 'Variant', options: [
        { value: 'flat', label: 'Flat' },
        { value: 'bordered', label: 'Bordered' },
        { value: 'light', label: 'Light' },
        { value: 'faded', label: 'Faded' },
      ], defaultValue: 'flat' },
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      showControls: { type: 'checkbox', label: 'Show Controls', defaultValue: true },
    },
    defaultSize: { width: 300, height: 40 },
  },

  modal: {
    displayName: 'Modal',
    props: {
      size: { type: 'select', label: 'Size', options: [
        { value: 'xs', label: 'Extra Small' },
        { value: 'sm', label: 'Small' },
        { value: 'md', label: 'Medium' },
        { value: 'lg', label: 'Large' },
        { value: 'xl', label: 'Extra Large' },
        { value: 'full', label: 'Full' },
      ], defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'lg' },
      shadow: { type: 'select', label: 'Shadow', options: shadowOptions, defaultValue: 'lg' },
      backdrop: { type: 'select', label: 'Backdrop', options: [
        { value: 'transparent', label: 'Transparent' },
        { value: 'opaque', label: 'Opaque' },
        { value: 'blur', label: 'Blur' },
      ], defaultValue: 'opaque' },
      isDismissable: { type: 'checkbox', label: 'Dismissable', defaultValue: true },
    },
    contentFields: {
      title: { label: 'Title' },
      body: { label: 'Body', multiline: true },
    },
    defaultSize: { width: 400, height: 300 },
  },

  tooltip: {
    displayName: 'Tooltip',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      shadow: { type: 'select', label: 'Shadow', options: shadowOptions, defaultValue: 'sm' },
      placement: { type: 'select', label: 'Placement', options: [
        { value: 'top', label: 'Top' },
        { value: 'bottom', label: 'Bottom' },
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
      ], defaultValue: 'top' },
    },
    contentFields: {
      content: { label: 'Content' },
    },
    defaultSize: { width: 100, height: 32 },
  },

  popover: {
    displayName: 'Popover',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'lg' },
      shadow: { type: 'select', label: 'Shadow', options: shadowOptions, defaultValue: 'md' },
      placement: { type: 'select', label: 'Placement', options: [
        { value: 'top', label: 'Top' },
        { value: 'bottom', label: 'Bottom' },
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
      ], defaultValue: 'bottom' },
      backdrop: { type: 'select', label: 'Backdrop', options: [
        { value: 'transparent', label: 'Transparent' },
        { value: 'opaque', label: 'Opaque' },
        { value: 'blur', label: 'Blur' },
      ], defaultValue: 'transparent' },
    },
    contentFields: {
      title: { label: 'Title' },
      content: { label: 'Content', multiline: true },
    },
    defaultSize: { width: 100, height: 32 },
  },

  heading: {
    displayName: 'Heading',
    props: {
      size: { type: 'select', label: 'Size', options: [
        { value: 'h1', label: 'H1' },
        { value: 'h2', label: 'H2' },
        { value: 'h3', label: 'H3' },
        { value: 'h4', label: 'H4' },
        { value: 'h5', label: 'H5' },
        { value: 'h6', label: 'H6' },
      ], defaultValue: 'h2' },
    },
    contentFields: {
      text: { label: 'Text' },
    },
    defaultSize: { width: 300, height: 40 },
  },

  paragraph: {
    displayName: 'Paragraph',
    props: {
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
    },
    contentFields: {
      text: { label: 'Text', multiline: true },
    },
    defaultSize: { width: 300, height: 80 },
  },

  code: {
    displayName: 'Code Block',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'default' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
    },
    contentFields: {
      code: { label: 'Code', multiline: true },
    },
    defaultSize: { width: 300, height: 100 },
  },

  link: {
    displayName: 'Link',
    props: {
      color: { type: 'select', label: 'Color', options: colorOptions, defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: sizeOptions, defaultValue: 'md' },
      underline: { type: 'select', label: 'Underline', options: [
        { value: 'none', label: 'None' },
        { value: 'hover', label: 'Hover' },
        { value: 'always', label: 'Always' },
        { value: 'active', label: 'Active' },
        { value: 'focus', label: 'Focus' },
      ], defaultValue: 'none' },
      isDisabled: { type: 'checkbox', label: 'Disabled', defaultValue: false },
      isExternal: { type: 'checkbox', label: 'External', defaultValue: false },
    },
    contentFields: {
      text: { label: 'Text' },
      href: { label: 'URL' },
    },
    defaultSize: { width: 100, height: 24 },
  },

  image: {
    displayName: 'Image',
    props: {
      radius: { type: 'select', label: 'Radius', options: radiusOptions, defaultValue: 'md' },
      shadow: { type: 'select', label: 'Shadow', options: shadowOptions, defaultValue: 'none' },
      isBlurred: { type: 'checkbox', label: 'Blurred', defaultValue: false },
      isZoomed: { type: 'checkbox', label: 'Zoomed', defaultValue: false },
    },
    contentFields: {
      src: { label: 'Image URL' },
      alt: { label: 'Alt Text' },
    },
    defaultSize: { width: 200, height: 150 },
  },
};

// Helper to get default props for a component type
export function getDefaultProps(componentType: string): Record<string, unknown> {
  const config = componentConfigs[componentType];
  if (!config) return {};

  const props: Record<string, unknown> = {};
  for (const [key, propConfig] of Object.entries(config.props)) {
    props[key] = propConfig.defaultValue;
  }
  return props;
}

// Helper to get default content for a component type
export function getDefaultContent(componentType: string): Record<string, string> {
  const config = componentConfigs[componentType];
  if (!config?.contentFields) return {};

  const defaults: Record<string, string> = {
    text: 'Text',
    label: 'Label',
    header: 'Header',
    body: 'Content goes here',
    footer: '',
    title: 'Title',
    content: 'Content',
    placeholder: 'Enter text...',
    description: '',
    errorMessage: '',
    name: 'User',
    src: '',
    alt: 'Image',
    href: '#',
    code: 'const example = "code";',
    value: '50',
  };

  const content: Record<string, string> = {};
  for (const key of Object.keys(config.contentFields)) {
    content[key] = defaults[key] || '';
  }
  return content;
}

// Color values for rendering
export const colorValues: Record<string, string> = {
  default: '#d4d4d8',
  primary: '#006FEE',
  secondary: '#9353d3',
  success: '#17c964',
  warning: '#f5a524',
  danger: '#f31260',
};

// Get computed background color based on variant and color
export function getComponentBgColor(variant: string, color: string): string {
  const colorValue = colorValues[color] || colorValues.primary;

  switch (variant) {
    case 'solid':
      return colorValue;
    case 'shadow':
      return colorValue;
    case 'flat':
      return `${colorValue}20`; // 20% opacity
    case 'faded':
      return '#f4f4f5';
    case 'bordered':
    case 'ghost':
    case 'light':
      return 'transparent';
    default:
      return colorValue;
  }
}

// Get text color based on variant and color
export function getComponentTextColor(variant: string, color: string): string {
  const colorValue = colorValues[color] || colorValues.primary;

  switch (variant) {
    case 'solid':
    case 'shadow':
      return '#ffffff';
    case 'bordered':
    case 'ghost':
    case 'light':
    case 'flat':
      return colorValue;
    case 'faded':
      return '#71717a';
    default:
      return '#ffffff';
  }
}

// Get border style based on variant
export function getComponentBorder(variant: string, color: string): string {
  const colorValue = colorValues[color] || colorValues.primary;

  switch (variant) {
    case 'bordered':
      return `2px solid ${colorValue}`;
    case 'faded':
      return '2px solid #e4e4e7';
    default:
      return 'none';
  }
}

// Get radius value in pixels
export function getRadiusValue(radius: string): number {
  switch (radius) {
    case 'none': return 0;
    case 'sm': return 4;
    case 'md': return 8;
    case 'lg': return 12;
    case 'full': return 9999;
    default: return 8;
  }
}

// Get shadow value
export function getShadowValue(shadow: string): string {
  switch (shadow) {
    case 'sm': return '0 1px 2px 0 rgb(0 0 0 / 0.05)';
    case 'md': return '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)';
    case 'lg': return '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)';
    case 'none':
    default: return 'none';
  }
}
