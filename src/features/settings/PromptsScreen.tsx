import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';

import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import {
  ScreenContainer,
  Card,
  Toggle,
  Button,
  Input,
  LoadingSpinner,
} from '../../shared/components';
import { fontSizes, spacing } from '../../constants/theme';

export function PromptsScreen() {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const {
    prompts,
    isLoading,
    initialize,
    togglePrompt,
    addPrompt,
  } = usePromptStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newPlaceholder, setNewPlaceholder] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleAddPrompt = async () => {
    if (!newQuestion.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    setIsAdding(true);
    try {
      await addPrompt(newQuestion.trim(), newPlaceholder.trim());
      haptics.success();
      setNewQuestion('');
      setNewPlaceholder('');
      setShowAddForm(false);
    } catch (error) {
      haptics.error();
      Alert.alert('Error', 'Failed to add prompt');
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingSpinner fullScreen message="Loading prompts..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Configure the reflection questions that appear when you create a new
        journal entry. Enable the prompts you find most helpful.
      </Text>

      {prompts.map((prompt) => (
        <Card key={prompt.id} style={styles.promptCard}>
          <Toggle
            value={prompt.enabled}
            onValueChange={(enabled) => togglePrompt(prompt.id, enabled)}
            label={prompt.question}
          />
          {prompt.placeholder && (
            <Text style={[styles.placeholder, { color: colors.textMuted }]}>
              Placeholder: "{prompt.placeholder}"
            </Text>
          )}
        </Card>
      ))}

      {showAddForm ? (
        <Card style={styles.addForm}>
          <Text style={[styles.addFormTitle, { color: colors.text }]}>
            Add Custom Prompt
          </Text>
          <Input
            label="Question"
            placeholder="What do you want to reflect on?"
            value={newQuestion}
            onChangeText={setNewQuestion}
            autoFocus
          />
          <Input
            label="Placeholder (optional)"
            placeholder="Hint text for the answer..."
            value={newPlaceholder}
            onChangeText={setNewPlaceholder}
          />
          <View style={styles.addFormButtons}>
            <Button
              title="Cancel"
              variant="secondary"
              onPress={() => {
                setShowAddForm(false);
                setNewQuestion('');
                setNewPlaceholder('');
              }}
              style={styles.cancelButton}
            />
            <Button
              title="Add Prompt"
              onPress={handleAddPrompt}
              loading={isAdding}
              style={styles.addButton}
            />
          </View>
        </Card>
      ) : (
        <Button
          title="Add Custom Prompt"
          variant="secondary"
          onPress={() => setShowAddForm(true)}
          style={styles.addPromptButton}
        />
      )}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          {prompts.filter((p) => p.enabled).length} of {prompts.length} prompts enabled
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    fontSize: fontSizes.base,
    lineHeight: 24,
    marginBottom: spacing[6],
  },
  promptCard: {
    marginBottom: spacing[4],
  },
  placeholder: {
    fontSize: fontSizes.xs,
    marginTop: spacing[2],
    fontStyle: 'italic',
  },
  addPromptButton: {
    marginTop: spacing[2],
  },
  addForm: {
    marginTop: spacing[2],
  },
  addFormTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    marginBottom: spacing[4],
  },
  addFormButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing[4],
  },
  cancelButton: {
    marginRight: spacing[3],
  },
  addButton: {
    minWidth: 120,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  footerText: {
    fontSize: fontSizes.sm,
  },
});
