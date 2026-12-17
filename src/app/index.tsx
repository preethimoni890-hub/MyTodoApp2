import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';

import { auth, db } from '../../firebase';

type Task = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  userId: string;
};

const categories = ['Study', 'Personal', 'Work', 'Other'];

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Study');
  const [apiTasks, setApiTasks] = useState<any[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const tasksQuery = query(
      collection(db, 'tasks'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const taskList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Task[];

        setTasks(taskList);
      },
      (error) => Alert.alert('Firebase Error', error.message)
    );

    return unsubscribe;
  }, [user]);

  const handleAuth = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Please enter email and password');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password must be at least 6 characters');
      return;
    }

    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        Alert.alert('Success', 'Account created successfully!');
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (error: any) {
      Alert.alert('Authentication Error', error.message);
    }
  };

  const addTask = async () => {
    if (!title.trim() || !user) {
      Alert.alert('Please enter a task');
      return;
    }

    try {
      await addDoc(collection(db, 'tasks'), {
        title: title.trim(),
        category,
        completed: false,
        userId: user.uid,
        createdAt: new Date(),
      });

      setTitle('');
      Keyboard.dismiss();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };
  const fetchApiTasks = async () => {
  setApiLoading(true);

  try {
    const response = await fetch(
      'https://jsonplaceholder.typicode.com/todos?_limit=5'
    );

    if (!response.ok) {
      throw new Error('Failed to fetch API data');
    }

    const data = await response.json();
    setApiTasks(data);

  } catch (error: any) {
    Alert.alert('API Error', error.message);
  } finally {
    setApiLoading(false);
  }
};
  useEffect(() => {
  fetchApiTasks();
}, []);
  const toggleTask = async (task: Task) => {
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        completed: !task.completed,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const clearAllTasks = async () => {
    if (!user) return;

    Alert.alert('Clear All', 'Delete all your tasks?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const snapshot = await getDocs(
              query(
                collection(db, 'tasks'),
                where('userId', '==', user.uid)
              )
            );

            await Promise.all(
              snapshot.docs.map((item) =>
                deleteDoc(doc(db, 'tasks', item.id))
              )
            );
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>My Todo App</Text>
        <Text style={styles.subtitle}>
          {isSignup ? 'Create Your Account' : 'Welcome Back!'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          placeholder="Password (minimum 6 characters)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={[styles.input, { marginTop: 12 }]}
        />

        <TouchableOpacity style={styles.addButton} onPress={handleAuth}>
          <Text style={styles.addButtonText}>
            {isSignup ? 'Sign Up' : 'Login'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsSignup(!isSignup)}>
          <Text style={styles.switchText}>
            {isSignup
              ? 'Already have an account? Login'
              : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.heading}>My Todo App</Text>
          <Text style={styles.subtitle}>Manage your daily tasks</Text>
        </View>

        <TouchableOpacity onPress={() => signOut(auth)}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.userEmail}>{user.email}</Text>
      <Text style={styles.listTitle}>API Tasks</Text>

{apiLoading ? (
  <ActivityIndicator size="large" />
) : (
  apiTasks.map((item) => (
    <View key={item.id} style={styles.taskCard}>
      <Text style={styles.taskTitle}>{item.title}</Text>
    </View>
  ))
)}
      <TextInput
        style={styles.input}
        placeholder="Enter your task"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Choose Category</Text>

      <View style={styles.categories}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.selectedCategory,
            ]}
            onPress={() => setCategory(item)}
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

      <TouchableOpacity style={styles.addButton} onPress={addTask}>
        <Text style={styles.addButtonText}>+ Add Task</Text>
      </TouchableOpacity>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>My Tasks ({tasks.length})</Text>
        <TouchableOpacity onPress={clearAllTasks}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tasks yet. Add one!</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <TouchableOpacity
              style={styles.taskDetails}
              onPress={() => toggleTask(item)}
            >
              <Text style={styles.taskTitle}>
                {item.completed ? '☑ ' : '☐ '}
                {item.title}
              </Text>
              <Text style={styles.taskCategory}>{item.category}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => deleteTask(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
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
    backgroundColor: '#F4F6FA',
    padding: 20,
    paddingTop: 60,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginBottom: 25,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userEmail: {
    color: '#64748B',
    marginBottom: 15,
  },
  logoutText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#D5DCE8',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 10,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  selectedCategory: {
    backgroundColor: '#2563EB',
  },
  categoryText: {
    color: '#334155',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  switchText: {
    color: '#2563EB',
    textAlign: 'center',
    marginTop: 25,
    fontWeight: 'bold',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172554',
  },
  clearText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 30,
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskDetails: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  taskCategory: {
    color: '#64748B',
    marginTop: 5,
  },
  deleteText: {
    color: '#DC2626',
    fontWeight: 'bold',
    marginLeft: 10,
  },
});