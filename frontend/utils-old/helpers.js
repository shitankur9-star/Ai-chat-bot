export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffHours = (now - date) / (1000 * 60 * 60);

  if (diffHours < 24 && now.getDate() === date.getDate()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  if (diffHours < 48 && now.getDate() - date.getDate() === 1) {
    return 'Yesterday';
  }

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const truncate = (str, length = 28) => {
  if (!str) return '';
  return str.length > length ? str.substring(0, length) + '...' : str;
};

export const copyToClipboard = async (text) => {
  if (navigator?.clipboard) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  return false;
};
