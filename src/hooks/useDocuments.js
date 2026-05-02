import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { documentApi } from '../api/documentApi';
import { applicationKeys } from './useApplications';
import { adminKeys } from './useAdmin';
import { adminApi } from '../api/adminApi';

const DOCUMENT_QUERY_OPTIONS = {
  staleTime: 30_000,
  refetchOnWindowFocus: false,
};

// Query key factory
export const documentKeys = {
  all: ['documents'],
  byApplication: (applicationId) => [...documentKeys.all, 'application', applicationId],
  pending: () => [...documentKeys.all, 'pending'],
};

const REQUIRED_DOCUMENT_TYPES = [
  'AADHAR',
  'PAN_CARD',
  'SALARY_SLIP',
  'BANK_STATEMENT',
  'ITR',
];

function updateListItemStatus(list, documentId, updater) {
  if (!Array.isArray(list)) {
    return list;
  }

  return list.map((item) => (String(item?.id) === String(documentId) ? updater(item) : item));
}

function deriveApplicationStatusFromDocuments(documents) {
  if (!Array.isArray(documents) || documents.length === 0) {
    return null;
  }

  const latestByType = documents.reduce((acc, doc) => {
    if (!doc?.documentType) {
      return acc;
    }

    const current = acc[doc.documentType];
    const currentTime = current?.uploadedAt ? new Date(current.uploadedAt).getTime() : 0;
    const nextTime = doc?.uploadedAt ? new Date(doc.uploadedAt).getTime() : 0;

    if (!current || nextTime >= currentTime) {
      acc[doc.documentType] = doc;
    }

    return acc;
  }, {});

  const hasAllRequiredDocuments = REQUIRED_DOCUMENT_TYPES.every((type) => latestByType[type]);
  const allRequiredVerified =
    hasAllRequiredDocuments &&
    REQUIRED_DOCUMENT_TYPES.every((type) => latestByType[type]?.status === 'VERIFIED');

  return allRequiredVerified ? 'DOCS_VERIFIED' : 'DOCS_PENDING';
}

function updateApplicationCaches(queryClient, applicationId, nextStatus) {
  if (!applicationId || !nextStatus) {
    return;
  }

  const applicationIds = [...new Set([applicationId, String(applicationId)])];

  applicationIds.forEach((id) => {
    queryClient.setQueryData(applicationKeys.detail(id), (current) =>
      current ? { ...current, status: nextStatus } : current
    );

    queryClient.setQueryData(applicationKeys.status(id), (current) =>
      current ? { ...current, currentStatus: nextStatus } : current
    );
  });

  queryClient.setQueryData(applicationKeys.my(), (current) =>
    Array.isArray(current)
      ? current.map((app) =>
          String(app?.id) === String(applicationId) ? { ...app, status: nextStatus } : app
        )
      : current
  );

  queryClient.setQueryData(adminKeys.applications(), (current) =>
    Array.isArray(current)
      ? current.map((app) =>
          String(app?.id) === String(applicationId) ? { ...app, status: nextStatus } : app
        )
      : current
  );
}

/**
 * Query hook that fetches all documents for a given application (applicant view).
 * Requirements: 12.1
 */
export function useDocuments(applicationId, options = {}) {
  return useQuery({
    queryKey: documentKeys.byApplication(applicationId),
    queryFn: () => documentApi.getByApplication(applicationId).then((res) => res.data),
    enabled: !!applicationId,
    ...DOCUMENT_QUERY_OPTIONS,
    ...options,
  });
}

/**
 * Query hook that fetches all documents for a given application (admin view).
 * Uses the admin endpoint which doesn't require APPLICANT role.
 * Requirements: 14.2
 */
export function useDocumentsAdmin(applicationId, options = {}) {
  return useQuery({
    queryKey: [...documentKeys.byApplication(applicationId), 'admin'],
    queryFn: () => documentApi.getByApplicationAdmin(applicationId).then((res) => res.data),
    enabled: !!applicationId,
    ...DOCUMENT_QUERY_OPTIONS,
    ...options,
  });
}

/**
 * Mutation hook for uploading a document.
 *
 * Expected variables shape:
 *   { formData: FormData, onProgress?: (percent: number) => void }
 *
 * Invalidates the per-application document list on success so the UI
 * refreshes without a full page reload (Requirement 11.6).
 * Requirements: 11.2, 15.2
 */
export function useUploadDocument(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ formData, onProgress }) =>
      documentApi.upload(formData, onProgress).then((res) => res.data),
    onSuccess: (data, variables, ...rest) => {
      toast.success('Document uploaded successfully');
      const applicationId = data?.applicationId ?? variables?.formData?.get?.('applicationId');
      queryClient.invalidateQueries({ queryKey: documentKeys.byApplication(applicationId) });
      queryClient.invalidateQueries({ queryKey: [...documentKeys.byApplication(applicationId), 'admin'] });
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(applicationId) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.status(applicationId) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.my() });
      queryClient.invalidateQueries({ queryKey: adminKeys.applications() });
      queryClient.invalidateQueries({ queryKey: documentKeys.pending() });
      options.onSuccess?.(data, variables, ...rest);
    },
    onError: (error) => {
      toast.error(error?.message ?? 'An unexpected error occurred');
      options.onError?.(error);
    },
    ...options,
  });
}

/**
 * Query hook that fetches all documents pending admin verification.
 * Requirements: 15.2
 */
export function usePendingDocuments(options = {}) {
  return useQuery({
    queryKey: documentKeys.pending(),
    queryFn: () => documentApi.getPendingAdmin().then((res) => res.data),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Mutation hook for verifying or rejecting a document.
 *
 * Expected variables shape:
 *   { id: string, body: { status: 'VERIFIED' | 'REJECTED', remarks: string } }
 *
 * Invalidates the pending documents list on success so the verified document
 * is removed from the list without a full page reload (Requirement 15.8).
 * Requirements: 15.5
 */
export function useVerifyDocument(options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => documentApi.verifyDocument(id, body).then((res) => res.data),
    onMutate: async (variables) => {
      const applicationId = variables?.applicationId ?? options?.applicationId;
      const nextStatus = variables?.body?.status;
      const nextRemarks = variables?.body?.remarks ?? '';
      const applicationIds = applicationId
        ? [...new Set([applicationId, String(applicationId)])]
        : [];

      await Promise.all([
        ...applicationIds.map((id) =>
          queryClient.cancelQueries({ queryKey: documentKeys.byApplication(id) })
        ),
        ...applicationIds.map((id) =>
          queryClient.cancelQueries({ queryKey: [...documentKeys.byApplication(id), 'admin'] })
        ),
        ...applicationIds.map((id) =>
          queryClient.cancelQueries({ queryKey: applicationKeys.detail(id) })
        ),
        ...applicationIds.map((id) =>
          queryClient.cancelQueries({ queryKey: applicationKeys.status(id) })
        ),
        queryClient.cancelQueries({ queryKey: applicationKeys.my() }),
        queryClient.cancelQueries({ queryKey: adminKeys.applications() }),
      ]);

      const snapshots = applicationIds.map((id) => ({
        id,
        applicantDocs: queryClient.getQueryData(documentKeys.byApplication(id)),
        adminDocs: queryClient.getQueryData([...documentKeys.byApplication(id), 'admin']),
        applicationDetail: queryClient.getQueryData(applicationKeys.detail(id)),
        applicationStatus: queryClient.getQueryData(applicationKeys.status(id)),
      }));
      const previousMyApplications = queryClient.getQueryData(applicationKeys.my());
      const previousAdminApplications = queryClient.getQueryData(adminKeys.applications());

      if (applicationIds.length > 0) {
        applicationIds.forEach((id) => {
          const applicantKey = documentKeys.byApplication(id);
          const adminKey = [...documentKeys.byApplication(id), 'admin'];

          queryClient.setQueryData(applicantKey, (current) =>
            updateListItemStatus(current, variables?.id, (item) => ({
              ...item,
              status: nextStatus,
              remarks: nextRemarks,
            }))
          );
          queryClient.setQueryData(adminKey, (current) =>
            updateListItemStatus(current, variables?.id, (item) => ({
              ...item,
              status: nextStatus,
              remarks: nextRemarks,
            }))
          );
        });

        const currentDocuments = applicationIds
          .flatMap((id) => [
            queryClient.getQueryData([...documentKeys.byApplication(id), 'admin']),
            queryClient.getQueryData(documentKeys.byApplication(id)),
          ])
          .find(Array.isArray) ?? [];

        const derivedStatus = deriveApplicationStatusFromDocuments(currentDocuments);
        updateApplicationCaches(queryClient, applicationId, derivedStatus);
      }

      return {
        applicationId,
        snapshots,
        previousMyApplications,
        previousAdminApplications,
      };
    },
    onSuccess: (data, variables, ...rest) => {
      toast.success('Document status updated');
      const applicationId = data?.applicationId ?? variables?.applicationId ?? options?.applicationId;
      const nextDocument = {
        ...data,
        status: variables?.body?.status ?? data?.status,
        remarks: variables?.body?.remarks ?? data?.remarks,
      };

      const applicationIds = [...new Set([applicationId, String(applicationId)])];
      applicationIds.forEach((id) => {
        const applicantKey = documentKeys.byApplication(id);
        const adminKey = [...documentKeys.byApplication(id), 'admin'];

        queryClient.setQueryData(applicantKey, (current) =>
          updateListItemStatus(current, data?.id ?? variables?.id, () => nextDocument)
        );
        queryClient.setQueryData(adminKey, (current) =>
          updateListItemStatus(current, data?.id ?? variables?.id, () => nextDocument)
        );
      });
      queryClient.setQueryData(documentKeys.pending(), (current) =>
        Array.isArray(current)
          ? current.filter((doc) => String(doc?.id) !== String(data?.id ?? variables?.id))
          : current
      );

      const currentDocuments = applicationIds
        .flatMap((id) => [
          queryClient.getQueryData([...documentKeys.byApplication(id), 'admin']),
          queryClient.getQueryData(documentKeys.byApplication(id)),
        ])
        .find(Array.isArray) ?? [];
      const derivedStatus = deriveApplicationStatusFromDocuments(currentDocuments);
      updateApplicationCaches(queryClient, applicationId, derivedStatus);
      options.onSuccess?.(data, variables, ...rest);

      window.setTimeout(() => {
        adminApi.evictCache().catch(console.error).finally(() => {
          queryClient.invalidateQueries({ queryKey: documentKeys.pending() });
          if (applicationId) {
            queryClient.invalidateQueries({ queryKey: documentKeys.byApplication(applicationId), refetchType: 'inactive' });
            queryClient.invalidateQueries({ queryKey: [...documentKeys.byApplication(applicationId), 'admin'], refetchType: 'inactive' });
            queryClient.invalidateQueries({ queryKey: applicationKeys.detail(applicationId), refetchType: 'inactive' });
            queryClient.invalidateQueries({ queryKey: applicationKeys.status(applicationId), refetchType: 'inactive' });
            queryClient.invalidateQueries({ queryKey: applicationKeys.my(), refetchType: 'inactive' });
            queryClient.invalidateQueries({ queryKey: adminKeys.applications(), refetchType: 'inactive' });
          }
        });
      }, 1000);
    },
    onError: (error, _variables, context) => {
      context?.snapshots?.forEach((snapshot) => {
        queryClient.setQueryData(documentKeys.byApplication(snapshot.id), snapshot.applicantDocs);
        queryClient.setQueryData([...documentKeys.byApplication(snapshot.id), 'admin'], snapshot.adminDocs);
        queryClient.setQueryData(applicationKeys.detail(snapshot.id), snapshot.applicationDetail);
        queryClient.setQueryData(applicationKeys.status(snapshot.id), snapshot.applicationStatus);
      });
      queryClient.setQueryData(applicationKeys.my(), context?.previousMyApplications);
      queryClient.setQueryData(adminKeys.applications(), context?.previousAdminApplications);
      toast.error(error?.message ?? 'An unexpected error occurred');
      options.onError?.(error);
    },
    ...options,
  });
}
