'use client';

import React from 'react';
import {
  Button,
  Modal,
  NumberInput,
  SimpleGrid,
  Textarea,
  TextInput,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { Transaction } from '@repo/core';
import CategoryInput from '../CategoryInput';

interface TransactionFormProps {
  opened: boolean;
  close: () => void;
  onSubmit: (newTransaction: Transaction) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  opened,
  close,
  onSubmit,
}) => {
  const form = useForm<Transaction>({
    mode: 'uncontrolled',
    initialValues: {
      id: crypto.randomUUID(),
      date: new Date(),
      payee: '',
      category: '',
      amount: 0,
      account: '',
      notes: '',
    },
  });

  return (
    <Modal opened={opened} onClose={close} title="Transaction Form">
      <form onSubmit={form.onSubmit(onSubmit)}>
        <SimpleGrid>
          <TextInput
            {...form.getInputProps('payee')}
            label="Payee"
            placeholder="Payee..."
          />
          <CategoryInput {...form.getInputProps('category')} />
          <NumberInput
            {...form.getInputProps('amount')}
            label="Amount"
            placeholder="Amount..."
          />
          <TextInput
            {...form.getInputProps('account')}
            label="Account"
            placeholder="Account..."
          />
          <Textarea
            {...form.getInputProps('notes')}
            label="Notes"
            placeholder="Notes..."
          />
          <Button type="submit">Submit</Button>
        </SimpleGrid>
      </form>
    </Modal>
  );
};
