export default {
  input: './backend/openapi.yaml',
  output: 'src/generated/client',
  plugins: [
    {
      name: '@tanstack/react-query',
      // The HTTP method picks the default success/error toast text (see src/lib/mutation-toast.ts).
      mutationOptions: {
        meta: (operation: { method: string }) => ({ method: operation.method }),
      },
    },
  ],
}
