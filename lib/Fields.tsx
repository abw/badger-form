import Field from './Field.js'
import { isBoolean, splitList } from '@abw/badger-utils'
import { gridGapClasses } from './Utils.js'
import { FieldsComponentProps } from './types.js'

export const Fields = ({
  names,
  className,
  grid=false,
  gap=4,
  stack,
  ...props
}: FieldsComponentProps) => {
  const namesList = splitList(names) as string[]
  if (isBoolean(grid) && grid) {
    grid = namesList.length
  }
  return (
    <div className={gridGapClasses({grid, gap, stack, props}, className)}>
      { namesList.map(
        (name) =>
          <Field
            key={name as string}
            name={name}
            {...props}
          />
      )}
    </div>
  )
}

export default Fields
