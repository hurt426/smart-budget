'use client';

import React, { useEffect, useState } from 'react';
import { Combobox, InputBase, useCombobox } from '@mantine/core';

const categories = [
  'Entertainment',
  'Food:Eating Out',
  'Food:Groceries',
  'Auto:Fuel',
  'Auto:Maintenance',
  'House',
  'Kids',
  'Church',
  'Pets',
  'Utilities',
  'Health',
  'House',
  'Vacation',
];

interface CustomInputProps {
  value?: string;
  defaultValue?: string;
  onChange: (value: string) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
}

export const CategoryInput: React.FC<CustomInputProps> = ({
  value,
  onChange,
  onFocus,
  onBlur,
  error,
}) => {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  const [data, setData] = useState(categories);
  // const [value, setValue] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  useEffect(() => {
    setSearch(value || '');
  }, [value]);

  const exactOptionMatch = data.some((item) => item === search);
  const filteredOptions = exactOptionMatch
    ? data
    : data.filter((item) => item.toLowerCase().includes(search?.toLowerCase().trim()));

  const options = filteredOptions.map((item, index) => (
    <Combobox.Option value={item} key={index}>
      {item}
    </Combobox.Option>
  ));

  return (
    <Combobox
      store={combobox}
      withinPortal={false}
      onOptionSubmit={(val) => {
        if (val === '$create') {
          setData((current) => [...current, search]);
          onChange(search);
        } else {
          onChange(val);
          setSearch(val);
        }

        combobox.closeDropdown();
      }}
    >
      <Combobox.Target>
        <InputBase
          rightSection={<Combobox.Chevron />}
          value={search}
          onChange={(event) => {
            combobox.openDropdown();
            combobox.updateSelectedOptionIndex();
            setSearch(event.currentTarget.value);
          }}
          onClick={() => combobox.openDropdown()}
          onFocus={(event) => {
            combobox.openDropdown();
            if (onFocus) {
              onFocus(event);
            }
          }}
          onBlur={(event) => {
            combobox.closeDropdown();
            setSearch(value || '');
            if (onBlur) {
              onBlur(event);
            }
          }}
          label="Category"
          placeholder="Category..."
          rightSectionPointerEvents="none"
          error={error}
        />
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {options}
          {!exactOptionMatch && search.trim().length > 0 && (
            <Combobox.Option value="$create">+ Create {search}</Combobox.Option>
          )}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
};
