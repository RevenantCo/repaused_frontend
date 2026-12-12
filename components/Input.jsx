import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Labelled form field with an optional leading icon, hint and error.
 *
 * Password inputs get an eye button that toggles the text between hidden and
 * visible.
 *
 * Drop it inside a form and pass the same controlled-input props you would
 * give a native `<input>`: `value`, `onChange`, `autoComplete`, `required`...
 *
 * @param {Object} props
 * @param {string} props.id
 * @param {string} [props.name]             Defaults to `id`.
 * @param {string} props.label
 * @param {string} [props.type]             Native input type. Defaults to `text`.
 * @param {string|number} [props.value]
 * @param {(event: React.ChangeEvent<HTMLInputElement>) => void} [props.onChange]
 * @param {string} [props.autoComplete]
 * @param {string} [props.placeholder]      Defaults to the label.
 * @param {React.ComponentType<{ size?: number, className?: string }>} [props.icon]
 * @param {React.ReactNode} [props.hint]    Helper text shown under the label.
 * @param {React.ReactNode} [props.error]   Error text; also turns the field red.
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 * @param {string} [props.className]        Extra classes for the wrapper.
 * @param {string} [props.inputClassName]   Extra classes for the input.
 */
export default function Input({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  placeholder,
  icon: Icon,
  hint,
  error,
  required = false,
  disabled = false,
  className = "",
  inputClassName = "",
  ...props
}) {
  const [passwordVisible, setPasswordVisible] = useState(false);

  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const isPassword = type === "password";
  const inputType = isPassword && passwordVisible ? "text" : type;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label
        className="ml-1 flex items-center gap-1.5 text-sm text-[#ece8df]"
        htmlFor={id}
      >
        {Icon && <Icon size={14} className="text-[#6E726A]" />}
        {label}
        {required && (
          <span className="text-[#B85C55]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {hint && (
        <p id={hintId} className="ml-1 text-xs leading-5 text-[#6E726A]">
          {hint}
        </p>
      )}

      <div className="relative">
        <input
          id={id}
          name={name ?? id}
          type={inputType}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder ?? label}
          required={required}
          disabled={disabled}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-[#161916] px-3.5 py-3 text-[#ece8df] transition placeholder:text-[#6E726A] focus:outline-none focus:ring-2 disabled:opacity-50 ${
            isPassword ? "pr-11" : ""
          } ${
            error
              ? "border-[#B85C55] focus:border-[#B85C55] focus:ring-[#B85C55]/20"
              : "border-[#363C36] focus:border-[#B3E378] focus:ring-[#B3E378]/20"
          } ${inputClassName}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setPasswordVisible((visible) => !visible)}
            disabled={disabled}
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[#6E726A] transition-colors hover:text-[#ece8df] focus:outline-none focus-visible:text-[#B3E378] disabled:pointer-events-none disabled:opacity-50"
          >
            {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="ml-1 text-xs text-[#f0c8c3]">
          {error}
        </p>
      )}
    </div>
  );
}
