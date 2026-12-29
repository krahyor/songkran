'use client';
import { useState } from 'react';
import { Check, ChevronDown, MapPin, Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type Props = {
  value: string;
  options: readonly string[];
  onSelect: (value: string) => void;
  saved?: boolean;
};
export function LocationPicker({ value, options, onSelect, saved = false }: Props) {
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState('');
  const title = saved ? 'เลือกที่อยู่ที่บันทึกไว้' : 'เลือกพื้นที่จัดส่ง';
  const matches = options.filter((option) =>
    option.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  function choose(option: string) {
    onSelect(option);
    setOpen(false);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setQuery('');
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className={'place-trigger ' + (saved ? 'place-field' : '')}
          aria-label={title + ' · ' + (value || 'ระบุที่อยู่อื่น')}
        >
          <span className="place-symbol">
            <MapPin size={18} />
          </span>
          <span className="place-caption">
            <small>{saved ? 'ที่อยู่ที่บันทึกไว้' : 'พื้นที่จัดส่ง'}</small>
            <strong>{saved ? (options.includes(value) ? value : 'ระบุที่อยู่อื่น') : value.split(',')[0]}</strong>
          </span>
          <ChevronDown size={14} />
        </button>
      </DialogTrigger>
      <DialogContent className="place-dialog">
        <DialogHeader className="place-intro">
          <span className="place-symbol">
            <MapPin size={23} />
          </span>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {saved ? 'เลือกที่อยู่สำหรับรับออเดอร์นี้' : 'เลือกย่านที่ต้องการรับอาหารและของฝาก'}
          </DialogDescription>
        </DialogHeader>
        <label className="place-search">
          <Search size={18} />
          <input
            type="search"
            aria-label={saved ? 'ค้นหาที่อยู่' : 'ค้นหาพื้นที่'}
            placeholder={saved ? 'ค้นหาชื่อสถานที่หรือที่อยู่' : 'ค้นหาย่าน เช่น อารีย์'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="place-list">
          {matches.map((option, i) => {
            const [name, ...details] = option.split(saved ? ' · ' : ', ');
            return (
              <button
                className="place-option"
                type="button"
                key={option + i}
                aria-pressed={option === value}
                onClick={() => choose(option)}
              >
                <MapPin size={18} />
                <span>
                  <strong>{name}</strong>
                  {details.length > 0 && <small>{details.join(saved ? ' · ' : ', ')}</small>}
                </span>
                {option === value && <Check size={18} />}
              </button>
            );
          })}
          {!matches.length && <p role="status">ไม่พบ{saved ? 'ที่อยู่' : 'พื้นที่'}ที่ตรงกับคำค้น</p>}
        </div>
        {saved && (
          <button className="text-link" type="button" onClick={() => choose('')}>
            ระบุที่อยู่อื่น
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
