import TextInput from '../../../../components/common/TextInput/TextInput';
import type { InputHTMLAttributes } from 'react';
import Button from '../../../../components/common/Button/Button';

type Props = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onReset: () => void;
  canReset: boolean;
  help: string;
  inputProps?: Pick<
    InputHTMLAttributes<HTMLInputElement>,
    'minLength' | 'maxLength' | 'required' | 'placeholder' | 'className'
  >;
};

export default function SettingForm({
  id,
  label,
  name,
  value,
  onChange,
  onSave,
  onReset,
  canReset,
  help,
  inputProps,
}: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="inline-form">
        <TextInput
          id={id}
          {...inputProps}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <Button type="submit">Save {name}</Button>
        <Button variant="text" disabled={!canReset} onClick={onReset}>
          Reset {name}
        </Button>
      </div>
      <p className="field-help">{help}</p>
    </form>
  );
}
