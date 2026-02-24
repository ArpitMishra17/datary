import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Keyboard } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  Layout,
} from 'react-native-reanimated';

import { useDimensionStore } from '../../store/useDimensionStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { ScreenContainer, Card, Toggle, LoadingSpinner, Button, Input, TextArea } from '../../shared/components';
import { fonts, fontSizes, spacing, layout, animations } from '../../constants/theme';

interface EditState {
  name: string;
  description: string;
  interpretationRules: string;
}

interface DimensionCardProps {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  interpretationRules: string;
  onToggle: (id: string, enabled: boolean) => void;
  onSaveEdit: (id: string, updates: EditState) => void;
  allNames: string[];
  index: number;
}

function DimensionCard({
  id,
  name,
  description,
  enabled,
  interpretationRules,
  onToggle,
  onSaveEdit,
  allNames,
  index,
}: DimensionCardProps) {
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [editState, setEditState] = useState<EditState>({
    name,
    description,
    interpretationRules,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EditState, string>>>({});

  const rulesHeight = useSharedValue(enabled ? 1 : 0);
  const rulesOpacity = useSharedValue(enabled ? 1 : 0);

  useEffect(() => {
    rulesHeight.value = withSpring(enabled ? 1 : 0, animations.spring.gentle);
    rulesOpacity.value = withTiming(enabled ? 1 : 0, { duration: 200 });
  }, [enabled]);

  const rulesAnimatedStyle = useAnimatedStyle(() => ({
    maxHeight: rulesHeight.value * 200,
    opacity: rulesOpacity.value,
    overflow: 'hidden' as const,
  }));

  const validate = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof EditState, string>> = {};
    const trimmedName = editState.name.trim();

    if (!trimmedName) {
      newErrors.name = 'Name is required';
    } else {
      const duplicate = allNames.some(
        (n) => n.toLowerCase() === trimmedName.toLowerCase() && n.toLowerCase() !== name.toLowerCase()
      );
      if (duplicate) {
        newErrors.name = 'A dimension with this name already exists';
      }
    }

    if (!editState.interpretationRules.trim()) {
      newErrors.interpretationRules = 'Interpretation rules are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [editState, allNames, name]);

  const handleEdit = () => {
    setEditState({ name, description, interpretationRules });
    setErrors({});
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setErrors({});
  };

  const handleSave = () => {
    if (!validate()) return;
    Keyboard.dismiss();
    onSaveEdit(id, {
      name: editState.name.trim(),
      description: editState.description.trim(),
      interpretationRules: editState.interpretationRules.trim(),
    });
    setIsEditing(false);
  };

  return (
    <Animated.View entering={FadeIn.delay(index * 80).duration(400)} layout={Layout.springify()}>
      <Card variant="outlined" style={styles.dimensionCard}>
        {isEditing ? (
          <Animated.View entering={FadeIn.duration(200)}>
            <Input
              label="Name"
              value={editState.name}
              onChangeText={(text) => setEditState((s) => ({ ...s, name: text }))}
              error={errors.name}
              containerStyle={styles.editField}
            />
            <Input
              label="Description"
              value={editState.description}
              onChangeText={(text) => setEditState((s) => ({ ...s, description: text }))}
              containerStyle={styles.editField}
            />
            <TextArea
              label="Interpretation rules"
              value={editState.interpretationRules}
              onChangeText={(text) => setEditState((s) => ({ ...s, interpretationRules: text }))}
              error={errors.interpretationRules}
              minHeight={80}
              containerStyle={styles.editField}
            />
            <View style={styles.editActions}>
              <Button
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={handleCancel}
                style={styles.editButton}
              />
              <Button
                title="Save"
                variant="primary"
                size="sm"
                onPress={handleSave}
                style={styles.editButton}
              />
            </View>
          </Animated.View>
        ) : (
          <>
            <View style={styles.cardHeader}>
              <View style={styles.toggleContainer}>
                <Toggle
                  value={enabled}
                  onValueChange={(val) => onToggle(id, val)}
                  label={name}
                  description={description}
                />
              </View>
              <TouchableOpacity
                onPress={handleEdit}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={[styles.editLabel, { color: colors.accent }]}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Animated.View style={rulesAnimatedStyle}>
              <View style={[styles.rulesContainer, { borderTopColor: colors.borderSubtle }]}>
                <Text style={[styles.rulesTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
                  Interpretation rules
                </Text>
                <Text style={[styles.rulesText, { color: colors.textSecondary }]}>
                  {interpretationRules}
                </Text>
              </View>
            </Animated.View>
          </>
        )}
      </Card>
    </Animated.View>
  );
}

interface AddFormState {
  name: string;
  description: string;
  interpretationRules: string;
}

const emptyForm: AddFormState = { name: '', description: '', interpretationRules: '' };

export function DimensionsScreen() {
  const { colors } = useTheme();
  const {
    dimensions,
    isLoading,
    initialize,
    toggleDimension,
    updateDimensionDetails,
    addDimension,
  } = useDimensionStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState<AddFormState>(emptyForm);
  const [addErrors, setAddErrors] = useState<Partial<Record<keyof AddFormState, string>>>({});

  useEffect(() => {
    initialize();
  }, [initialize]);

  const allNames = dimensions.map((d) => d.name);

  const handleSaveEdit = useCallback(
    (id: string, updates: EditState) => {
      updateDimensionDetails(id, updates);
    },
    [updateDimensionDetails]
  );

  const validateAdd = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof AddFormState, string>> = {};
    const trimmedName = addForm.name.trim();

    if (!trimmedName) {
      newErrors.name = 'Name is required';
    } else {
      const duplicate = allNames.some(
        (n) => n.toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        newErrors.name = 'A dimension with this name already exists';
      }
    }

    if (!addForm.interpretationRules.trim()) {
      newErrors.interpretationRules = 'Interpretation rules are required';
    }

    setAddErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [addForm, allNames]);

  const handleAdd = useCallback(() => {
    if (!validateAdd()) return;
    Keyboard.dismiss();
    addDimension(
      addForm.name.trim(),
      addForm.description.trim(),
      addForm.interpretationRules.trim()
    );
    setAddForm(emptyForm);
    setAddErrors({});
    setShowAddForm(false);
  }, [addForm, validateAdd, addDimension]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingSpinner fullScreen message="Loading dimensions..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Choose which dimensions the AI will score your journal entries on.
      </Text>

      {dimensions.map((dimension, index) => (
        <DimensionCard
          key={dimension.id}
          id={dimension.id}
          name={dimension.name}
          description={dimension.description}
          enabled={dimension.enabled}
          interpretationRules={dimension.interpretationRules}
          onToggle={toggleDimension}
          onSaveEdit={handleSaveEdit}
          allNames={allNames}
          index={index}
        />
      ))}

      {showAddForm ? (
        <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(150)}>
          <Card variant="outlined" style={styles.dimensionCard}>
            <Text style={[styles.addFormTitle, { color: colors.text, fontFamily: fonts.heading }]}>
              New dimension
            </Text>
            <Input
              label="Name"
              value={addForm.name}
              onChangeText={(text) => setAddForm((s) => ({ ...s, name: text }))}
              error={addErrors.name}
              containerStyle={styles.editField}
            />
            <Input
              label="Description"
              value={addForm.description}
              onChangeText={(text) => setAddForm((s) => ({ ...s, description: text }))}
              placeholder="Optional short description"
              containerStyle={styles.editField}
            />
            <TextArea
              label="Interpretation rules"
              value={addForm.interpretationRules}
              onChangeText={(text) => setAddForm((s) => ({ ...s, interpretationRules: text }))}
              error={addErrors.interpretationRules}
              placeholder="How should the AI interpret and score this dimension?"
              minHeight={80}
              containerStyle={styles.editField}
            />
            <View style={styles.editActions}>
              <Button
                title="Cancel"
                variant="ghost"
                size="sm"
                onPress={() => {
                  setShowAddForm(false);
                  setAddForm(emptyForm);
                  setAddErrors({});
                }}
                style={styles.editButton}
              />
              <Button
                title="Add dimension"
                variant="primary"
                size="sm"
                onPress={handleAdd}
                style={styles.editButton}
              />
            </View>
          </Card>
        </Animated.View>
      ) : (
        <Button
          title="Add dimension"
          variant="secondary"
          onPress={() => setShowAddForm(true)}
          fullWidth
          style={styles.addButton}
        />
      )}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted, fontFamily: fonts.body }]}>
          {dimensions.filter((d) => d.enabled).length} of {dimensions.length} enabled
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
  dimensionCard: {
    marginBottom: spacing[3],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  toggleContainer: {
    flex: 1,
  },
  editLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    paddingTop: spacing[0.5],
  },
  rulesContainer: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
  },
  rulesTitle: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    marginBottom: spacing[2],
  },
  rulesText: {
    fontSize: fontSizes.sm,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  editField: {
    marginBottom: spacing[3],
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing[2],
    marginTop: spacing[1],
  },
  editButton: {
    minHeight: 38,
  },
  addFormTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    marginBottom: spacing[4],
  },
  addButton: {
    marginTop: spacing[2],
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
