'use client';

import {
  Box,
  Button,
  Card,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from 'src/store/hooks';

import LineItemsTable from './Forms/LineItems';
import PremiumBreadcrumbs from 'src/components/DynamicBreadcrumbs/page';
import PurchaseRequestForm from './Forms/BasicInformation';
import StylishDocumentUpload from './Forms/Attachment';
import { createPurchaseRequest } from 'src/store/slices/PurchaseRequests/PurchaseRequestsSlice';
import { fetchRequestStatuses } from 'src/store/slices/RequestStatus/RequestStatusSlice';
import { fetchUsers } from 'src/store/slices/User/UserSlice';
import { useAuthContext } from 'src/auth/hooks';
import { useRouter } from 'next/navigation';

const steps = [
  'Basic Information',
  'Line Items',
  'Attachments',
];

export default function PRStepper() {
  const dispatch = useAppDispatch();
  const prData = useAppSelector((state) => state.purchaseRequest);
  const { data: requestStatuses } = useAppSelector(
    (state) => state.requestStatuses
  );
  const { data: users } = useAppSelector((state) => state.users);
  const { user } = useAuthContext();
  const [activeStep, setActiveStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    dispatch(fetchRequestStatuses());
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const resolveUserId = () => {
    const email = user?.email?.toLowerCase();
    const matched =
      (email &&
        users?.find((u) => u.chr_user_email.toLowerCase() === email)) ||
      users?.[0];
    return matched?.pk_chr_user_id || '';
  };

  const handleSubmit = async () => {
    try {
      const pendingStatus = requestStatuses?.find(
        (s) => s.chr_status_code === 'PENDING_APPROVAL'
      );
      const userId = resolveUserId();

      if (!pendingStatus) {
        console.error('PENDING_APPROVAL status not found');
        return;
      }
      if (!userId) {
        console.error('No active user found');
        return;
      }
      if (!prData.basicInfo.priorityId) {
        console.error('Priority is required');
        return;
      }

      const payload = {
        strRequestNumber: `PR-${Date.now()}`,
        strTitle: prData.basicInfo.title,
        strDescription: prData.basicInfo.description,
        strCurrentStatusId: pendingStatus.pk_chr_request_status_id,
        strPriorityId: prData.basicInfo.priorityId,
        intEstimatedValue: Number(prData.basicInfo.estimatedValue),
        strCurrency: prData.basicInfo.currency,
        strRequestedById: userId,
        strDepartmentId: prData.basicInfo.departmentId,
        strCategoryId: prData.basicInfo.strCategoryId,
        strCreatedId: userId,
        arrItems: prData.lineItems.map((item) => ({
          strItemId: item.itemId,
          intQuantity: item.quantity,
        })),
      };

      setSubmitting(true);
      const resultAction = await dispatch(createPurchaseRequest(payload));

      if (createPurchaseRequest.fulfilled.match(resultAction)) {
        router.push('/purchase-requests');
      } else {
        console.error('Failed:', resultAction.payload);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return <PurchaseRequestForm />;

      case 1:
        return <LineItemsTable />;

      case 2:
        return <StylishDocumentUpload />;

      default:
        return null;
    }
  };

  return (
    <Box >
<Box
  sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 2,
  }}
>
  <PremiumBreadcrumbs
    title="Purchase Requests"
    paths={[
      { label: 'Home', href: '/dashboard' },
      { label: 'PR', href: '/purchase-requests/purchase-request' },
    ]}
  />

  <Box sx={{ display: 'flex', gap: 1 }}>
    <Button
      disabled={activeStep === 0}
      onClick={handleBack}
      variant="outlined"
              color="primary"

      sx={{
        textTransform: 'none',
        fontWeight: 600,
                  borderRadius:0.5

      }}
    >
      Previous
    </Button>

    {activeStep < steps.length - 1 ? (
      <Button
        variant="contained"
        onClick={handleNext}
                color="primary"

        sx={{
          textTransform: 'none',
          fontWeight: 600,
                    borderRadius:0.5

        }}
      >
        Next
      </Button>
    ) : (
      <Button
        variant="contained"
        color="primary"
        onClick={handleSubmit}
        disabled={submitting}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          borderRadius:0.5
        }}
      >
        Submit Purchase Request
      </Button>
    )}
  </Box>
</Box>

<Box mb={2} sx={{ borderTop: '1px dashed #d1d5db' }} />        
      <Card
        elevation={0}
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          boxShadow:0
        }}
      >
<Box
  sx={{
    width: '100%',
    maxWidth:
      activeStep === 0 || activeStep === 2
        ? 800
        : '100%',
  }}
>
  {renderStepContent()}
</Box>


      </Card>
    </Box>
  );
}
