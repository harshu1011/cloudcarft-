import { supabase } from './supabase';

export async function fetchLearningProgress(userId) {
  const { data, error } = await supabase
    .from('learning_progress')
    .select('path_id, progress, current_lesson, updated_at')
    .eq('user_id', userId);
  if (error) throw error;
  return data;
}

export async function saveLearningProgress({ userId, pathId, progress, currentLesson }) {
  const { data, error } = await supabase
    .from('learning_progress')
    .upsert({ user_id: userId, path_id: pathId, progress, current_lesson: currentLesson, updated_at: new Date().toISOString() }, { onConflict: 'user_id,path_id' })
    .select('path_id, progress, current_lesson, updated_at')
    .single();
  if (error) throw error;
  return data;
}
