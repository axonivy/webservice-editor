import type { JavaType, WebServiceIcon, WsPropertyMeta } from '@axonivy/webservice-editor-protocol';

export const META_PROPS = [
  {
    deprecated: false,
    property: 'jakarta.xml.ws.client.connectionTimeout',
    description:
      'Specifies the amount of time, in milliseconds, that the consumer will attempt to establish a connection before it times out.',
    defaultValue: '30000',
    examples: ['10000', '60000']
  },
  {
    deprecated: false,
    property: 'proxy.host',
    description: 'The name of the proxy server. Used by the ch.ivyteam.ivy.webservice.exec.cxf.feature.ProxyFeature',
    defaultValue: '',
    examples: []
  },
  { deprecated: false, property: 'username', description: 'The username used to authenticate on the remote web service', defaultValue: '', examples: [] },
  { deprecated: false, property: 'password', description: 'The password used to authenticate on the remote web service', defaultValue: '', examples: [] }
] as const satisfies WsPropertyMeta[];

export const META_FEATURES = [
  {
    simpleName: 'IgnorePolicyFeature',
    packageName: 'ch.ivyteam.ivy.webservice.exec.cxf.feature.policy',
    fullQualifiedName: 'ch.ivyteam.ivy.webservice.exec.cxf.feature.policy.IgnorePolicyFeature'
  },
  {
    simpleName: 'ProxyFeature',
    packageName: 'ch.ivyteam.ivy.webservice.exec.cxf.feature',
    fullQualifiedName: 'ch.ivyteam.ivy.webservice.exec.cxf.feature.ProxyFeature'
  }
] as const satisfies JavaType[];

export const META_ICONS = [
  { name: 'microsoft', path: '/icons/microsoft.svg', relativePath: 'res:/webContent/icons/microsoft.svg' }
] as const satisfies WebServiceIcon[];

export const META_WSDL_SPEC = {
  namespaces: ['urn:ws.test.ivyteam.ch']
};
