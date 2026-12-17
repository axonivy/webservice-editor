import type { WsPropertyMeta } from '@axonivy/webservice-editor-protocol';
import { propertiesToBrowserNode } from './usePropertiesBrowser';

test('propertiesToBrowserNode marks deprecated properties and applies a strikethrough style', () => {
  const property: WsPropertyMeta = {
    property: 'legacy.property',
    description: 'A deprecated property',
    defaultValue: '',
    examples: [],
    deprecated: true
  };

  expect(propertiesToBrowserNode(property, 'Deprecated')).toEqual({
    value: 'legacy.property',
    valueClassName: 'line-through',
    info: 'Deprecated - A deprecated property',
    data: property,
    children: []
  });
});

test('propertiesToBrowserNode supports older engines that omit the deprecated field', () => {
  const property: WsPropertyMeta = {
    property: 'current.property',
    description: 'A supported property.',
    defaultValue: '',
    examples: [],
    deprecated: false
  };
  delete (property as { deprecated?: boolean }).deprecated;

  expect(propertiesToBrowserNode(property, 'Deprecated')).toEqual({
    value: 'current.property',
    valueClassName: undefined,
    info: 'A supported property.',
    data: property,
    children: []
  });
});
