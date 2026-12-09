import { Box, FormStatus } from '@vkontakte/vkui';

interface SearchErrorProps {
  message: string;
}

export function SearchError({ message }: SearchErrorProps) {
  return (
    <Box padding="system">
      <FormStatus title="Произошла ошибка" mode="error">
        {message}
      </FormStatus>
    </Box>
  );
}
