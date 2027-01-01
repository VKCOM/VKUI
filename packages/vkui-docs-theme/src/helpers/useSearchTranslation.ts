import { useEffect, useRef, useState } from 'react';

const languages = { sourceLanguage: 'ru', targetLanguage: 'en' };

interface SearchTranslator {
  translate: (text: string) => Promise<string>;
  destroy: () => void;
}

interface TranslatorAPI {
  availability: (options: typeof languages) => Promise<string>;
  create: (options: typeof languages) => Promise<SearchTranslator>;
}

async function createTranslator(api: TranslatorAPI) {
  const status = await api.availability(languages);
  if (status === 'unavailable' || (status !== 'available' && !navigator.userActivation?.isActive)) {
    return undefined;
  }
  return api.create(languages);
}

export function useSearchTranslation(query: string) {
  const translator = useRef<Promise<SearchTranslator | undefined> | undefined>(undefined);
  const [result, setResult] = useState<{ query: string; translation: string }>();

  useEffect(() => {
    return () => {
      void translator.current?.then((instance) => instance?.destroy());
      translator.current = undefined;
    };
  }, []);

  useEffect(() => {
    const api = (window as Window & { Translator?: TranslatorAPI }).Translator;
    if (!api || !/[а-яё]/i.test(query)) {
      return;
    }

    let stale = false;
    async function translate(api: TranslatorAPI) {
      translator.current ??= createTranslator(api).catch(() => undefined);
      const instance = await translator.current;
      if (!instance) {
        translator.current = undefined;
        return;
      }
      if (stale) {
        return;
      }

      const text = await instance.translate(query);
      if (!stale) {
        // Названия вроде IconButton и ArrowDown пишутся слитно.
        setResult({ query, translation: text.toLowerCase().replace(/[\s.-]+/g, '') });
      }
    }

    const timer = setTimeout(() => {
      void translate(api).catch(() => {
        // При ошибке перевода остаются результаты по исходному запросу.
      });
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query]);

  return result?.query === query ? result.translation : undefined;
}
