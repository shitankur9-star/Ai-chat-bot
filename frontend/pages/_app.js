import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import Head from 'next/head';

export default function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Head>
          <title>AI Chatbot Assistant | Real-Time Conversational AI</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <meta name="description" content="AI Chatbot with Next.js, Node.js, Express, Socket.io, and MongoDB" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <Component {...pageProps} />
      </AuthProvider>
    </ThemeProvider>
  );
}
