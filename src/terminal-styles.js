const styles = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  brightRed: '\x1b[91m',
  brightGreen: '\x1b[92m',
  brightYellow: '\x1b[93m',
  brightBlue: '\x1b[94m',
  brightMagenta: '\x1b[95m',
  brightCyan: '\x1b[96m',
};

const asciiArt = {
  logo: `${styles.brightCyan}◆${styles.reset} ${styles.bright}KOSTIN${styles.reset} ${styles.brightMagenta}BOT${styles.reset} ${styles.gray}v2${styles.reset}`,
  deploy: `${styles.brightYellow}◆${styles.reset} ${styles.bright}DEPLOY COMMANDS${styles.reset}`,
};

const rainbowColors = [styles.brightRed, styles.brightYellow, styles.brightGreen, styles.brightCyan, styles.brightBlue, styles.brightMagenta];
const rainbow = (text) => {
  let out = '';
  for (let i = 0; i < text.length; i++) out += rainbowColors[i % rainbowColors.length] + text[i];
  return out + styles.reset;
};

const gradient = (text, c1, c2) => {
  let out = '';
  for (let i = 0; i < text.length; i++) out += (i < text.length / 2 ? c1 : c2) + text[i];
  return out + styles.reset;
};

function stripAnsi(input) {
  return String(input).replace(/\x1b\[[0-9;]*m/g, '');
}

function padRight(input, width) {
  const plain = stripAnsi(input);
  const spaces = Math.max(0, width - plain.length);
  return input + ' '.repeat(spaces);
}

const log = {
  title: (text) => console.log(`\n${styles.bright}${styles.cyan}${text}${styles.reset}`),
  gradientTitle: (text) => console.log(`\n${gradient(text, styles.brightCyan, styles.brightMagenta)}`),
  section: (text) => {
    console.log(`\n${styles.gray}┌${'─'.repeat(54)}┐${styles.reset}`);
    console.log(`${styles.gray}│${styles.reset} ${padRight(`${styles.bright}${text}${styles.reset}`, 52)} ${styles.gray}│${styles.reset}`);
    console.log(`${styles.gray}└${'─'.repeat(54)}┘${styles.reset}`);
  },
  info: (text) => console.log(`  ${styles.gray}›${styles.reset} ${text}`),
  success: (text) => console.log(`  ${styles.green}✓${styles.reset} ${text}`),
  warn: (text) => console.log(`  ${styles.yellow}⚠${styles.reset} ${text}`),
  error: (text) => console.log(`  ${styles.red}✕${styles.reset} ${text}`),
  cmd: (text) => console.log(`  ${styles.brightBlue}↳${styles.reset} ${text}`),
  line: () => console.log(`${styles.gray}  ${'─'.repeat(54)}${styles.reset}`),
  kv: (key, value) => console.log(`  ${styles.gray}${padRight(`${key}:`, 16)}${styles.reset} ${value}`),
  box: (title, lines, color = styles.cyan) => {
    const contentWidth = 52;
    console.log(`\n${color}┌${'─'.repeat(contentWidth + 2)}┐${styles.reset}`);
    console.log(`${color}│${styles.reset} ${padRight(`${styles.bright}${title}${styles.reset}`, contentWidth)} ${color}│${styles.reset}`);
    console.log(`${color}├${'─'.repeat(contentWidth + 2)}┤${styles.reset}`);
    lines.forEach((line) => {
      console.log(`${color}│${styles.reset} ${padRight(line, contentWidth)} ${color}│${styles.reset}`);
    });
    console.log(`${color}└${'─'.repeat(contentWidth + 2)}┘${styles.reset}`);
  },
  loading: (text) => {
    const frames = ['◜', '◠', '◝', '◞', '◡', '◟'];
    let idx = 0;
    const started = Date.now();
    const interval = setInterval(() => {
      const frame = frames[idx++ % frames.length];
      process.stdout.write(`\r  ${styles.brightCyan}${frame}${styles.reset} ${styles.bright}${text}${styles.reset} ${styles.gray}${'.'.repeat((idx % 3) + 1)}${styles.reset}`);
    }, 90);

    return (doneText = '') => {
      clearInterval(interval);
      const durationMs = Date.now() - started;
      process.stdout.write('\r');
      process.stdout.write(' '.repeat(90));
      process.stdout.write('\r');
      const suffix = doneText ? ` ${styles.gray}${doneText}${styles.reset}` : '';
      console.log(`  ${styles.green}✓${styles.reset} ${text}${suffix} ${styles.gray}(${durationMs}ms)${styles.reset}`);
    };
  },
};

module.exports = { styles, asciiArt, log, rainbow, gradient };
