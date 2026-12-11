import {
  Flex,
  PanelMessage,
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  Spinner,
  useDefaultLayout,
  useDialogHotkeys,
  useHistoryData,
  useHotkeys,
  type Unary
} from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import type { WebServiceContext, WebServiceData, WebServiceEditorData } from '@axonivy/webservice-editor-protocol';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { AppProvider } from '../context/AppContext';
import { useClient } from '../context/ClientContext';
import { genQueryKey } from '../query/query-client';
import { useKnownHotkeys } from '../utils/useKnownHotkeys';
import { ADD_DIALOG_HOTKEY_IDS } from './dialog/AddWebServiceDialog';
import { ErrorFallback } from './main/ErrorFallback';
import { Main } from './main/Main';
import { WebServiceToolbar } from './main/WebServiceToolbar';
import { Sidebar } from './sidebar/Sidebar';

export type WebServiceEditorProps = { context: WebServiceContext; directSave?: boolean; onReady?: () => void };

export const Editor = ({ context, directSave, onReady }: WebServiceEditorProps) => {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const { open: addDialogOpen, onOpenChange: onAddDialogOpenChange } = useDialogHotkeys(ADD_DIALOG_HOTKEY_IDS);
  const [detail, setDetail] = useState(true);
  const [initialData, setInitialData] = useState<Array<WebServiceData> | undefined>(undefined);
  const history = useHistoryData<Array<WebServiceData>>();
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ groupId: 'webservice-editor-resize', storage: localStorage });

  const client = useClient();
  const queryClient = useQueryClient();

  const queryKeys = useMemo(
    () => ({
      data: (context: WebServiceContext) => genQueryKey('data', context),
      saveData: (context: WebServiceContext) => genQueryKey('saveData', context),
      validation: (context: WebServiceContext) => genQueryKey('validations', context)
    }),
    []
  );

  const { data, isPending, isError, isSuccess, error } = useQuery({
    queryKey: queryKeys.data(context),
    queryFn: () => client.data(context),
    structuralSharing: false
  });

  const { data: validations } = useQuery({
    queryKey: queryKeys.validation(context),
    queryFn: () => client.validate(context),
    initialData: [],
    enabled: isSuccess
  });

  useEffect(() => {
    const validationDispose = client.onValidationChanged(() => queryClient.invalidateQueries({ queryKey: queryKeys.validation(context) }));
    const dataDispose = client.onDataChanged(() => queryClient.invalidateQueries({ queryKey: queryKeys.data(context) }));
    const selectElementDispose = client.onSelectElement(key => setSelectedIndex(data?.data.findIndex(ws => ws.key === key) ?? -1));
    const addDialogOpenChangeDispose = client.onOpenAdd(() => onAddDialogOpenChange(true));
    return () => {
      validationDispose.dispose();
      dataDispose.dispose();
      selectElementDispose.dispose();
      addDialogOpenChangeDispose.dispose();
    };
  }, [client, context, queryClient, queryKeys, data?.data, onAddDialogOpenChange]);

  if (data?.data !== undefined && initialData === undefined) {
    setInitialData(data.data);
    history.push(data.data);
    onReady?.();
  }

  const mutation = useMutation({
    mutationKey: queryKeys.saveData(context),
    mutationFn: async (updateData: Unary<Array<WebServiceData>>) => {
      const saveData = queryClient.setQueryData<WebServiceEditorData>(queryKeys.data(context), prevData => {
        if (prevData) {
          return { ...prevData, data: updateData(prevData.data) };
        }
        return undefined;
      });
      if (saveData) {
        return client.saveData({ context, data: saveData.data, directSave: directSave ?? false });
      }
      return Promise.resolve();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.validation(context) })
  });

  const detailRef = useRef<HTMLDivElement>(null);
  const hotkeys = useKnownHotkeys();
  useHotkeys(
    hotkeys.focusInscription.hotkey,
    () => {
      setDetail(true);
      detailRef.current?.focus();
    },
    {
      scopes: ['global']
    }
  );

  if (isPending) {
    return (
      <Flex alignItems='center' justifyContent='center' className='size-full'>
        <Spinner />
      </Flex>
    );
  }
  if (isError) {
    return <PanelMessage icon={IvyIcons.ErrorXMark} message={t('common.message.errorOccurred', { message: error.message })} />;
  }
  if (data.data === undefined) {
    return <PanelMessage icon={IvyIcons.ErrorXMark} message={t('message.notFound')} />;
  }

  return (
    <AppProvider
      value={{
        data: data.data,
        setData: mutation.mutate,
        selectedIndex,
        setSelectedIndex,
        addDialogOpen,
        onAddDialogOpenChange,
        context: data.context,
        history,
        validations,
        detail,
        setDetail,
        helpUrl: data.helpUrl
      }}
    >
      <ResizableGroup orientation='horizontal' defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <ResizablePanel id='webservice-editor-main' defaultSize='50%' minSize='30%' className='bg-n75'>
          <Flex direction='column' className='h-full'>
            <WebServiceToolbar />
            <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[data]}>
              <Main />
            </ErrorBoundary>
          </Flex>
        </ResizablePanel>
        {detail && (
          <>
            <ResizableHandle />
            <ResizablePanel id='webservice-editor-detail' defaultSize='25%' minSize='20%'>
              <Flex direction='column' className='h-full'>
                <Sidebar ref={detailRef} />
              </Flex>
            </ResizablePanel>
          </>
        )}
      </ResizableGroup>
    </AppProvider>
  );
};
