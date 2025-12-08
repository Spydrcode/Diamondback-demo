import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { diamondbackTheme } from '@/src/theme/diamondbackTheme';

interface MessageModalProps {
  visible: boolean;
  onClose: () => void;
  onSend: (message: string) => void;
  title: string;
  subtitle?: string;
}

const MessageModal = ({ visible, onClose, onSend, title, subtitle }: MessageModalProps) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    onSend(message);
    setMessage('');
    onClose();
  };

  const handleClose = () => {
    setMessage('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <TextInput
            style={styles.input}
            placeholder="Type your message..."
            placeholderTextColor={diamondbackTheme.colors.textSecondary}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
          />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!message.trim()}
            >
              <Text style={styles.sendText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: diamondbackTheme.spacing.lg,
  },
  modalCard: {
    width: '100%',
    backgroundColor: diamondbackTheme.colors.cardBackground,
    borderRadius: diamondbackTheme.radius.lg,
    padding: diamondbackTheme.spacing.lg,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: diamondbackTheme.colors.textPrimary,
    marginBottom: diamondbackTheme.spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: diamondbackTheme.colors.textSecondary,
    marginBottom: diamondbackTheme.spacing.md,
  },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    borderRadius: diamondbackTheme.radius.md,
    padding: diamondbackTheme.spacing.md,
    color: diamondbackTheme.colors.textPrimary,
    textAlignVertical: 'top',
    marginBottom: diamondbackTheme.spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: diamondbackTheme.spacing.sm,
  },
  cancelButton: {
    paddingVertical: diamondbackTheme.spacing.sm,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    borderWidth: 1,
    borderColor: diamondbackTheme.colors.border,
    backgroundColor: diamondbackTheme.colors.cardBackground,
  },
  cancelText: {
    color: diamondbackTheme.colors.textPrimary,
    fontWeight: '700',
  },
  sendButton: {
    paddingVertical: diamondbackTheme.spacing.sm,
    paddingHorizontal: diamondbackTheme.spacing.md,
    borderRadius: diamondbackTheme.radius.md,
    backgroundColor: diamondbackTheme.colors.primary,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendText: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default MessageModal;
