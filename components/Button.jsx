import { Link } from "react-router-dom";

const VARIANTS = {
  green: {
    filled: 'border-transparent bg-[#B3E378] text-[#0A0B0A] hover:opacity-75',
    unfilled:
      'border-transparent text-[#ece8df] hover:border-[#B3E378] hover:text-[#B3E378]',
  },
  amber: {
    filled: 'border-transparent bg-[#E9A55B] text-[#0A0B0A] hover:opacity-75',
    unfilled: 'border-[#E9A55B] text-[#E9A55B] hover:bg-[#E9A55B]/10',
  },
};

/**
 * Shared action button.
 *
 * Renders an `<a>` when `href` is given (navigation), an `<Link>` when `to` is given (navigation), and a `<button>`
 * otherwise (actions/forms). Every extra prop (`onClick`, `disabled`,
 * `aria-*`, `target`, ...) is forwarded to the rendered element.
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {React.ReactNode} [props.icon]  Icon shown to the left of the label.
 * @param {string} [props.href]      Makes the button a link.
 * @param {'button'|'submit'|'reset'} [props.type]
 * @param {string} [props.className]
 * @param {'green'|'amber'} [props.variant]  Accent colour.
 * @param {boolean} [props.filled]   Primary (true) or secondary (false) look.
 */
export default function Button({
  children,
  type = 'button',
  className = '',
  href,
  variant = 'green',
  filled = true,
  icon,
  ...props
}) {
  const styles = VARIANTS[variant] ?? VARIANTS.green;
  const classes = `inline-flex items-center justify-center gap-2 whitespace-nowrap border py-3 px-4 rounded-xl transition-all hover:cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${
    filled ? styles.filled : styles.unfilled
  } ${className}`;

  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {icon}
        </span>
      )}
      {children}
    </>
  );

  if (props.to) {
    return (
      <Link to={props.to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
