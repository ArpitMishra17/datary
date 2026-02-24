import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, Pressable } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
} from 'react-native-reanimated';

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
import { fonts, fontSizes, spacing, animations } from '../../constants/theme';

export function PromptsScreen() {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const {
    prompts,
    isLoading,
    initialize,
    togglePrompt,
    addPrompt,
    updatePromptDetails,
  } = usePromptStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newPlaceholder, setNewPlaceholder] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editPlaceholder, setEditPlaceholder] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const startEditing = (prompt: { id: string; question: string; placeholder: string }) => {
    setEditingId(prompt.id);
    setEditQuestion(prompt.question);
    setEditPlaceholder(prompt.placeholder || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditQuestion('');
    setEditPlaceholder('');
  };

  const handleSaveEdit = async () => {
    if (!editQuestion.trim()) {
      Alert.alert('Error', 'Question cannot be empty');
      return;
    }

    setIsSaving(true);
    try {
      await updatePromptDetails(editingId!, {
        question: editQuestion.trim(),
        placeholder: editPlaceholder.trim(),
      });
      haptics.success();
      cancelEditing();
    } catch (error) {
      haptics.error();
      Alert.alert('Error', 'Failed to update prompt');
    } finally {
      setIsSaving(false);
    }
  };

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
        journal entry.
      </Text>

      {prompts.map((prompt, index) => (
        <Animated.View
          key={prompt.id}
          entering={FadeIn.delay(index * 80).duration(400)}
        >
          <Card style={styles.promptCard}>
            {editingId === prompt.id ? (
              <Animated.View entering={FadeInDown.duration(250)}>
                <Input
                  label="Question"
                  placeholder="What do you want to reflect on?"
                  value={editQuestion}
                  onChangeText={setEditQuestion}
                  autoFocus
                />
                <Input
                  label="Placeholder (optional)"
                  placeholder="Hint text for the answer..."
                  value={editPlaceholder}
                  onChangeText={setEditPlaceholder}
                />
                <View style={styles.editButtons}>
                  <Button
                    title="Cancel"
                    variant="ghost"
                    onPress={cancelEditing}
                    style={styles.cancelButton}
                  />
                  <Button
                    title="Save"
                    onPress={handleSaveEdit}
                    loading={isSaving}
                    style={styles.saveButton}
                  />
                </View>
              </Animated.View>
            ) : (
              <>
                <View style={styles.promptRow}>
                  <View style={styles.toggleContainer}>
                    <Toggle
                      value={prompt.enabled}
                      onValueChange={(enabled) => togglePrompt(prompt.id, enabled)}
                      label={prompt.question}
                    />
                  </View>
                  <Pressable
                    onPress={() => startEditing(prompt)}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.editTap,
                      { backgroundColor: pressed ? colors.surfaceHover : 'transparent' },
                    ]}
                  >
                    <Text style={[styles.editLabel, { color: colors.accent }]}>Edit</Text>
                  </Pressable>
                </View>
                {prompt.placeholder && (
                  <Text style={[styles.placeholder, { color: colors.textMuted, fontFamily: fonts.body }]}>
                    "{prompt.placeholder}"
                  </Text>
                )}
              </>
            )}
          </Card>
        </Animated.View>
      ))}

      {showAddForm ? (
        <Animated.View entering={FadeInDown.springify().damping(16).stiffness(140)}>
          <Card variant="glass" style={styles.addForm}>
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
                variant="ghost"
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
        </Animated.View>
      ) : (
        <Button
          title="Add Custom Prompt"
          variant="secondary"
          onPress={() => setShowAddForm(true)}
          style={styles.addPromptButton}
        />
      )}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted, fontFamily: fonts.body }]}>
          {prompts.filter((p) => p.enabled).length} of {prompts.length} enabled
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    fontSize: fontSizes.base,
    lineHeight: 22,
    marginBottom: spacing[6],
    letterSpacing: 0.1,
  },
  promptCard: {
    marginBottom: spacing[3],
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleContainer: {
    flex: 1,
    marginRight: spacing[2],
  },
  editTap: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: 6,
  },
  editLabel: {
    fontSize: fontSizes['2xs'],
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing[4],
  },
  saveButton: {
    minWidth: 90,
  },
  placeholder: {
    fontSize: fontSizes['2xs'],
    marginTop: spacing[2],
    letterSpacing: 0.3,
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
    letterSpacing: -0.2,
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
    fontSize: fontSizes['2xs'],
    letterSpacing: 1.5,
  },
});
