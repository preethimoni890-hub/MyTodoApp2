
import { useState } from 'react';
import {
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Task = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
};

const categories = ['Study', 'Personal', 'Work', 'Other'];

export default function HomeScreen() {
  const [task, setTask] = useState('');
  const [category, setCategory] = useState('Other');
  const [tasks, setTasks] = useState<Task[]>([]);

  const addTask = () => {
    if (!task.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: task.trim(),
      category: category,
      completed: false,
    };

    setTasks(prev => [...prev, newTask]);
    setTask('');
    Keyboard.dismiss();
  };

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(item => item.id !== id));
  };

  const completed = tasks.filter(item => item.completed).length;
  const pending = tasks.length - completed;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Todo App ✨</Text>
      <Text style={styles.subtitle}>
        Plan your day, achieve your goals!
      </Text>

      {/* Statistics */}
      <View style={styles.stats}>
        <View style={[styles.statBox, styles.totalBox]}>
          <Text style={[styles.number, styles.totalNumber]}>
            {tasks.length}
          </Text>
          <Text style={styles.statText}>Total</Text>
        </View>

        <View style={[styles.statBox, styles.completedBox]}>
          <Text style={[styles.number, styles.completedNumber]}>
            {completed}
          </Text>
          <Text style={styles.statText}>Completed</Text>
        </View>

        <View style={[styles.statBox, styles.pendingBox]}>
          <Text style={[styles.number, styles.pendingNumber]}>
            {pending}
          </Text>
          <Text style={styles.statText}>Pending</Text>
        </View>
      </View>

      {/* Add Task */}
      <Text style={styles.section}>Add New Task</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter your task..."
          value={task}
          onChangeText={setTask}
          onSubmitEditing={addTask}
        />

        <TouchableOpacity
          style={styles.addButton}
          onPress={addTask}
        >
          <Text style={styles.addText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Category */}
      <Text style={styles.categoryTitle}>Select Category</Text>

      <View style={styles.categoryRow}>
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryButton,
              category === item && styles.selectedCategory,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.selectedCategoryText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* My Tasks */}
      <View style={styles.titleRow}>
        <Text style={styles.section}>My Tasks</Text>

        {tasks.length > 0 && (
          <TouchableOpacity onPress={() => setTasks([])}>
            <Text style={styles.clear}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        style={styles.taskList}
        data={tasks}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No tasks yet. Add your first task!
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <TouchableOpacity
              style={styles.taskInfo}
              onPress={() => toggleTask(item.id)}
            >
              <Text style={styles.check}>
                {item.completed ? '☑' : '☐'}
              </Text>

              <View style={styles.taskDetails}>
                <Text
                  style={[
                    styles.taskText,
                    item.completed && styles.done,
                  ]}
                >
                  {item.title}
                </Text>

                <Text style={styles.taskCategory}>
                  Category: {item.category}
                </Text>

                <Text
                  style={[
                    styles.statusText,
                    item.completed
                      ? styles.completedStatus
                      : styles.pendingStatus,
                  ]}
                >
                  {item.completed ? 'Completed' : 'Pending'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => deleteTask(item.id)}
            >
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F3FF',
    padding: 22,
    paddingTop: 65,
  },
  heading: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#3730A3',
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginTop: 8,
    marginBottom: 25,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  statBox: {
    width: '31%',
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
  },
  totalBox: {
    backgroundColor: '#DBEAFE',
  },
  completedBox: {
    backgroundColor: '#DCFCE7',
  },
  pendingBox: {
    backgroundColor: '#FFEDD5',
  },
  number: {
    fontSize: 25,
    fontWeight: 'bold',
  },
  totalNumber: {
    color: '#2563EB',
  },
  completedNumber: {
    color: '#16A34A',
  },
  pendingNumber: {
    color: '#EA580C',
  },
  statText: {
    fontSize: 12,
    color: '#555',
    marginTop: 5,
  },
  section: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: '#4F46E5',
    width: 55,
    marginLeft: 10,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addText: {
    color: '#fff',
    fontSize: 30,
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 22,
  },
  categoryButton: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  selectedCategory: {
    backgroundColor: '#4F46E5',
  },
  categoryText: {
    color: '#333',
    fontSize: 13,
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#fff',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clear: {
    color: '#E53935',
    fontWeight: 'bold',
  },
  taskList: {
    flex: 1,
  },
  taskCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskDetails: {
    flex: 1,
  },
  check: {
    fontSize: 23,
    marginRight: 12,
  },
  taskText: {
    fontSize: 15,
    color: '#222',
    fontWeight: '600',
  },
  taskCategory: {
    fontSize: 12,
    color: '#777',
    marginTop: 5,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 5,
  },
  completedStatus: {
    color: '#16A34A',
  },
  pendingStatus: {
    color: '#EA580C',
  },
  done: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  delete: {
    color: '#E53935',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    marginTop: 25,
  },
});
