import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  Icon: any;
}

const Input = ({ label, type = "text", id, error, Icon, ...rest }: InputProps) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label
        htmlFor={id}
        className="pl-1 mb-0.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={id}
          type={type}
          placeholder="Ada Lovelace"
          className={`h-11 w-full rounded-2xl border border-input bg-card pl-10 pr-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4 focus:ring-primary/10 ${
            error ? "border-red-500" : "border-gray-200"
          }`}
          {...rest}
        />
      </div>

      {/* <input
        id={id}
        type={type}
        className={`px-4 py-3 w-full rounded-full border shadow
          placeholder:text-muted-foreground  ${
            error ? "border-red-500" : "border-gray-200"
          }`}
        {...rest}
      /> */}

      {error && <p className="pl-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
